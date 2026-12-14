# TheGram architecture

Major engineering decisions and their rationale. Update this file when a decision changes.

## Toolchain

| Decision | Rationale |
| --- | --- |
| TypeScript with strict mode | CLAUDE.md prefers TypeScript. Strict types catch selector and settings mistakes at build time. |
| WXT 0.21 as the build framework | It produces separate Manifest V3 packages for Chrome and Firefox from one source tree (`wxt build -b firefox --mv3`). It has typed storage with migrations (`wxt/utils/storage`) and a Vitest plugin with a fake `browser` API. |
| Vitest 5 with happy-dom | Fast DOM tests for content-script behavior against synthetic Instagram fixtures, sharing WXT's Vite configuration. |
| No React and no IndexedDB yet | The popup and dashboard are small and render from the feature catalog with plain DOM code. Neither existing code nor current requirements justify a UI framework. IndexedDB is deferred until a feature stores media or history (downloads, gallery, archives). Settings fit in `storage.local`. |
| Manifest V3 for both browsers | CLAUDE.md requirement. Firefox is built with `--mv3` explicitly. |

## Source layout

```
src/
  entrypoints/          WXT entrypoints: background (badge, download manager, dashboard opener), instagram.content (isolated world),
                        ghost.content (page world), popup, options (dashboard: settings, quick access, history, backup, lists)
  core/                 Runtime: scope, feature host, content runtime, settings, accounts, messages, search, diagnostics
    accounts/           Profiles and account links (pure rules) and the text the popup and dashboard show
    settings/           Store, resolve (toggle and choice validation), lists, presets, quick access, backups (encryption)
    downloads/          Download protocol, background manager, content-side client
  instagram/            Everything that knows about Instagram's DOM, URLs and JSON endpoints
    selectors.ts        The only place Instagram selectors, labels and endpoint paths live
    urls.ts             Pure permalink parsing and canonicalization
    dom-watcher.ts      One shared, batched MutationObserver
    navigation.ts       Client-side navigation detection without polling
    media.ts            Shared media-unit discovery and permalink resolution
    video-strip.ts      One row of TheGram buttons per video, beside the mute toggle
    media-api.ts        On-demand media and profile lookups: cache, one request per item, 429 backoff
    friendships.ts      Paced reading of the account's own follower and following lists
    user-feed.ts        Paced reading of a profile's posts and tagged posts
    account.ts          Signed-in account detection from the navigation bar
    signals.ts          The only place Instagram's activity-signal request names and frame markers live (ghost mode)
  features/
    catalog.ts          Feature metadata and settings definitions (no DOM code; imported by popup/dashboard)
    not-offered.ts      Behaviors left out, with reasons, for search and the dashboard
    runtime.ts          Feature modules for the content script
    <feature>/          One folder per feature
  ui/                   Design tokens, icons, the injected-control stylesheet, page menu, page cover, clipboard, components
tests/                  Vitest suites and synthetic fixtures
scripts/                Vitest wrapper, smoke test, UI audit, synthetic performance comparison, icon generation
public/icon/            Generated PNG icons (scripts/generate-icons.mjs)
```

## Feature contract

Every feature has two halves.

1. **Catalog entry** (`src/features/catalog.ts`): id, name, category, plain-language summary, master setting id, option settings with `requires` dependencies, search keywords, and a support summary per browser. The popup, dashboard and content script all read the same catalog.
2. **Runtime module** (`src/features/runtime.ts`): `id`, optional `detect()` capability check that returns a reason when unsupported, `start(ctx)`, optional `styles`, and optional `idle(env)`. The host calls `idle` whenever it applies state and the feature does not run (off, paused, unsupported, failed) and when TheGram unloads. It does not call it when features stop for an account change. `idle` resets page-level state that outlives the feature's scope, such as ghost mode's page-world settings.

`start(ctx)` receives a `FeatureContext` with:

- `scope`: a `Scope` that owns every listener, observer subscription, timer and injected node the feature creates. Stopping a feature disposes its scope, so cleanup cannot be forgotten.
- `values`: the resolved settings snapshot
- `state()` and `onState(listener)`: the full state the host applied last, and notification after each later apply until the feature stops. For controls that show or change other features' settings without restarting.
- `account`: the confirmed Instagram account (lower-case username), or `null` when the page has not shown one. Per-account data goes under `accountDataKey(account, name)` and is never written while this is `null`.
- `dom`: the shared DOM watcher
- `nav`: the navigation watcher
- `doc`, `win`, `log`

## Feature host and kill switch

`FeatureHost.apply(state)` computes the set of features that should run:

- **Global kill switch on** → none run.
- Otherwise a feature runs when its master setting and its dependency chain are on and `detect()` returns no reason.

The host stops features that should no longer run and starts new ones. It restarts a running feature when any of its settings changed or the account changed (the account is part of the snapshot it compares). Each `start` runs in a try/catch. A throwing feature has its scope disposed, is marked `failed` with a diagnostic entry, and does not affect Instagram or other features.

The content script applies state on load and on every `storage.onChanged` event, so the kill switch and settings take effect on open tabs without a reload. WXT's `ctx.onInvalidated` stops every feature when the extension is updated or unloaded. See "Content script lifecycle" for how the account decides which settings apply.

The kill switch lives in `local:global`, outside any settings profile, so a profile change can never silently re-enable TheGram.

A catalog entry may be `alwaysOn` (OLED dark, by the user's direction "it shall always be full oled"): it has no settings, the host runs it whenever TheGram is not paused, and the dashboard shows "Always on" instead of a switch. The global kill switch remains the way to turn it off, as CLAUDE.md requires for every injected change.

## Settings storage

| Key | Contents |
| --- | --- |
| `local:global` | `{ killSwitch: boolean }` (versioned, v1) |
| `local:directory` | `{ profiles: [{ id, name }], accounts: { <username>: { username, profileId, firstSeen, lastSeen } }, lastAccount }`. Profiles and account links in one key, so each change is a single atomic write. Read through `normalizeDirectory`, which drops malformed entries and always yields the `default` profile first. |
| `local:settings:<profileId>` | Map of setting id → value for one profile. Only values that differ from defaults are meaningful; unknown ids are ignored when resolving. `settings:default` predates profiles and needed no migration. |
| `local:acct:<username>:<name>` | Per-account data written by features (none yet). **Forget** in the dashboard removes every key with the account's prefix. |

Writes within one page are serialized through a promise queue to avoid lost updates. `watchState` listens to `storage.onChanged` for `global`, `directory` and `settings:*` only, so per-account data writes never reload settings. Its target (an account, or a profile id) is read on every load, so the content script, popup and dashboard can switch targets and call `refresh()`.


Setting types (2026-12-08): besides toggles, a setting can be a `choice`, one number from a fixed list (`choices`), shown as a select. `resolveValues` and `setSetting` accept only listed values (`isValidValue`). A choice counts as active when its own dependencies are; the feature host passes its value unchanged and features read it only while their toggles are on. It was added for Reel limits' minutes and counts. Free numbers and text stay out on purpose, because a fixed list needs no validation UI and cannot hold personal data.
## Accounts and settings profiles

| Decision | Rationale |
| --- | --- |
| Profiles hold values; accounts link to profiles | Matches RyukGram's "setting profiles … with links to accounts" and lets several accounts share one profile when the user wants that. |
| The first account adopts `default`; later accounts get `acct-<username>` | Keeps every setting made before account detection existed, and isolates later accounts by default as CLAUDE.md requires. |
| Deterministic `acct-<username>` ids | Two tabs registering the same new account at once write the same id and link, so the race needs no background coordinator. |
| Username (lower case) as the account key | It is what the page shows. Reading the numeric id would mean reading cookies or Instagram's data, which TheGram does not do. A rename appears as a new account (COMPATIBILITY.md). |
| No confirmed account → the most recently seen account's profile | Every tab of a browser profile shares Instagram's sign-in, so this is almost always right for settings. Features get `account: null` and store nothing per account, so history stays strictly isolated. |
| A confirmed account that is not registered → `default` profile | Only happens if registration failed; it is recorded as a content-free warning and not retried in a loop. |
| Detection from the navigation bar, found via `/explore/` and `/reels/` links | Hrefs are not localized. The smallest container holding both is the bar. Containers with `main`, `article` or a dialog are rejected, so post authors are never taken for the signed-in account. Selectors live in `ACCOUNT_SELECTORS`. |

### Content script lifecycle

`ContentRuntime` (`src/core/content-runtime.ts`) owns the feature host, the account watcher and the state watch.

1. On load it watches state. While the kill switch is off it starts the `AccountWatcher`, which re-checks after each DOM-watcher flush. While the last profile link it read is still connected with the same href, a check costs two attribute reads.
2. Features do not start until the account is known. When the watcher reports an account, the runtime registers it (`recordAccountSeen`, which writes only when something changed), then loads that account's profile and applies it.
3. If no account appears within 5 seconds, the runtime falls back to the most recently seen account's profile with `account: null`.
4. When a different account appears, `host.stopAll()` runs immediately, before the new account is registered and its settings are loaded, so nothing of the previous account keeps running.
5. A snapshot loaded for a previous account is ignored. A confirmed account missing from the directory (forgotten in the dashboard) is registered again while features keep running.
6. The kill switch stops the account watcher and its grace timer as well, so nothing observes the page while paused. Resuming detects the account again, including a switch made while paused.

### Messages

The popup asks the content script of the active Instagram tab for its status (`thegram:status`, `src/core/messages.ts`): the account it shows, and what ghost mode held back there. It uses `tabs.sendMessage`, which needs no extra permission. The content script answers synchronously with `sendResponse`, which works the same in Chrome and Firefox. Without an answer (no content script yet), the popup shows the most recently seen account.

## Ghost mode

| Decision | Rationale |
| --- | --- |
| A page-world content script (`world: 'MAIN'`, `document_start`) wraps `fetch`, `XMLHttpRequest`, `sendBeacon` and `WebSocket.send` | The signals are GraphQL requests identified by name in a header or the body, and realtime WebSocket frames. `declarativeNetRequest` sees neither bodies nor frames, and blocking `webRequest` is not available to MV3 extensions in Chrome. Running before Instagram's code means Instagram captures the wrappers. Supported in Chrome 111+ and Firefox 128+ (TheGram requires 140). No permission is added. |
| Wrappers act only on recognized signals; everything else is forwarded synchronously and unchanged | Keeps the effect on Instagram minimal and makes a wrong identifier fail safe: it is simply sent. |
| Hold recognized signals while settings are unknown, release after 15 s | Prevents leaks while the page loads and the account is detected, or while features restart for another account. The release limit keeps a broken TheGram from breaking Instagram. |
| Dropped requests get a synthetic 200 (`{"data":{},"status":"ok"}`); dropped XHRs complete as loaded | Instagram's code does not retry or wait forever. |
| Any exception in TheGram's wrapper code forwards the original call | A failure in TheGram never blocks Instagram. |
| Settings reach the page world through DOM events with JSON string details (`src/features/ghost-mode/protocol.ts`) | Page-world scripts have no extension APIs. Strings cross worlds unchanged in both browsers. The page can see and forge these events, which gives Instagram no power it lacks in its own page. |
| The isolated-world feature sends settings on start, `null` (unknown) on stop, and "off" from `idle` | Matches the three situations: running, switching accounts, and off, paused or unloading. |
| A ping event tells the popup whether the page-world script exists | Tabs opened before TheGram was installed or updated have no page script. The popup asks the user to reload them instead of implying they are protected. |

## Instagram integration

- **Selectors**: `src/instagram/selectors.ts` holds every selector and accessible-label list. An Instagram layout change should be fixable there.
- **Shared DOM observation**: one `MutationObserver` (childList, subtree) on `document.body` while at least one subscriber exists. Mutations are batched: added elements are collected into a bounded set, collapsed to their top-most members and delivered after a short debounce. Subscribers process only added subtrees, never full-page rescans, except one initial scan at feature start. TheGram's own nodes (`data-thegram`) are ignored, so injecting a control does not trigger work.
  - Immediate subscribers (`subscribe(listener, { immediate: true })`, added 2026-12-13) get each observer callback's added elements in that callback, before the next paint. Only Clean feed uses one, and only for hiding posts: a post drawn at full height and hidden 60 ms later made Instagram's measuring feed jump. Immediate listeners run unbatched, so they must stay cheap. A burst larger than the pending bound is left to the batched listeners.
  - **Hiding items of Instagram's lists (2026-12-14):** never with `display: none`. Instagram's Home feed is a virtual list that measures each item as the distance from its top to the next item's top, and a `display: none` element reports the top of the screen. That corrupted the list's size cache, and the feed jumped, went blank or stopped. Clean feed hides feed items in place with no height (`IN_PLACE_REASONS` in `src/features/clean-feed/index.ts`). Any later feature that hides whole items of an Instagram list should do the same.
- **Navigation**: `popstate`, the Navigation API (`navigatesuccess`) when available, and a location comparison on each DOM-watcher flush. Instagram re-renders on every route change, so no timer polling is needed. Listeners exist only while subscribers do.
- **Media discovery**: `media.ts` finds media units (feed/post `article`s and Reels viewer items), their action rows, and resolves a unit's permalink. Reels-viewer items (a Like icon whose nearest ancestor holds a `<video>`) are recognized only on `/reels/` and `/reel/` routes, because other surfaces such as the Messages composer also carry a "Like" icon near videos. A unit's link is resolved at the moment of use, from the anchors currently inside it or from the page URL when the unit is the one centered in the viewport. This handles recycled DOM nodes.
- **Listeners removed during delivery**: the DOM and navigation watchers skip a listener that an earlier listener removed during the same delivery. An account change stops every feature from inside a DOM-watcher flush; without this check a stopped feature still received that batch and injected controls after its scope was disposed.
- **Event delegation**: injected controls carry `data-thegram-control`. One capture-phase listener per feature on `document` handles their clicks and keys and stops propagation, so Instagram's handlers never see TheGram clicks.

## Contextual controls

Contextual controls are real `<button>` elements with an accessible name, a tooltip and a visible focus ring. They inherit Instagram's icon color through `currentColor`, so light and dark themes match. Styles are injected as one `<style data-thegram>` per running feature and removed when it stops. Results are announced through one polite live region per feature.

## Theming

- **OLED dark on Instagram** (`src/features/oled-theme/`) writes one stylesheet that sets Instagram's own color variables under `html[data-thegram-oled]` and under Instagram's dark-scope classes, with `!important`.
  - No element is restyled individually, so the cost does not grow with the page.
  - Before applying, it removes its attribute and reads Instagram's own values. A variable is changed only when the page defines it and its value is dark and opaque, written back in the variable's own format: an `r, g, b` triplet or a CSS color.
  - This value gate is what makes unverified variable names safe: a wrong name changes nothing.
  - Re-evaluation is triggered only by class or style changes on `<html>`/`<body>` (a targeted observer, not subtree), the system color-scheme query, and navigation.
- **Chat backgrounds** (`src/features/chat-backgrounds/`) paint the conversation's pane and make Instagram's covering layers see-through, rather than restyle elements by class name.
  - Instagram's class names are generated and change. Which layers are opaque was not visible until the owner's report (2026-12-14), where a background set on `main` was covered completely.
  - The covering layers are found by geometry: `elementsFromPoint` at three points in the message area, between the topmost element and the pane. A layer counts only when it spans most of the area and is opaque, dark and without a picture. Bubbles and menus are too small, and light surfaces and chat-theme pictures fail the color test. The same value gate as the OLED theme makes a wrong guess harmless.
  - Hit-testing forces layout, so it is bounded. It runs for at most 12 DOM batches after the chat, the pane or a cleared layer changes, then stops until the next such change.
- **TheGram’s extension pages** share controls in `base.css`. The settings entrypoint supplies a neobrutalist palette and component styles in `dashboard.css`. The popup and Gallery use the OLED palette in `tokens.css`. DESIGN.md records both surfaces.

## In-page features: one rule for "as if nothing happened"

Controls placed inside Instagram's own rows or media (Copy clean link, the video speed button) take Instagram's visual language: its icon colour through `currentColor`, or the dark translucent pill of its on-video controls. TheGram's own surfaces inside Instagram (the ghost button and panel, the confirm question) use DESIGN.md's world in a shadow root, so Instagram's CSS cannot restyle them. Filters (Clean feed, Fewer distractions) leave no trace: one attribute and one stylesheet hide an item, and removing the attribute restores it. Each filter has its own attribute (`data-thegram-hidden`, `data-thegram-quiet`), so one feature's cleanup cannot undo another's hiding.

Text Instagram renders is never rewritten. Exact dates sets `data-thegram-date` on Instagram's `<time>` elements, and CSS hides the original text (font size 0) and shows the attribute through `::after` at the element's own measured size. React keeps owning its text nodes: an update it makes is never overwritten or lost, and removing the attribute restores the original exactly. Editing the text nodes would have broken that ownership, and a wrapper element would have changed Instagram's DOM structure.

Requests a feature makes on its own, without a click, are opt-in and bounded (Watchlist's daily round). They start late (30 s after load), only in a visible tab, one at a time with jittered gaps, and stop at the first 429. Tabs coordinate through a claim stored with the data, not through the background, so no background session is kept.

Page-level redirects (Start page) decide once per document load from `PerformanceNavigationTiming` (`navigate` only), and only while the address is still plain `/`. A setting can never take the user away from a page they reached deliberately.

Firefox content scripts see DOM objects through Xray wrappers, and some of their iterators cannot be spread there: `[...url.searchParams.keys()]` throws, while Chrome allows it. Content-script code therefore uses `forEach` or `Array.from` on DOM collections. Direct outside links shipped this bug to the synthetic smoke test, which caught it in Firefox only.

The DOM watcher reports the top-most added elements, and an added element can itself be what a feature looks for. Features use `queryWithin(root, selector)` (`src/instagram/query.ts`), which includes the root, rather than `root.querySelectorAll`.

Interception (Confirm actions, the video speed button) uses capture-phase listeners on the document, which run before React's listeners on Instagram's root, and stops only the events it owns.

## Ghost button on Instagram

| Decision | Rationale |
| --- | --- |
| A separate feature (`ghostButton`), not part of ghost mode | The button must stay visible while ghost mode is off, so it cannot live inside the feature it turns on and off. |
| `FeatureContext.state()` and `onState()` | The button shows and changes other features' settings (ghost mode's). Restarting it on every change would rebuild it and lose keyboard focus, so it re-renders in place from the host's live state. It writes through `setSetting(state.profileId, …)`, so changes go to the shown account's profile. |
| Shadow root on `<html>` | Outside Instagram's React tree, re-renders cannot remove it and Instagram's CSS cannot restyle it; its own styles never leak out. Events stop at the host, so Instagram's listeners never see its clicks or keys. |
| System font in the shadow root | It sits among Instagram's own controls, which use the system font. It also needs no font loading through Instagram's content security policy. |
| Pure `placeDock()` plus a separate `measureDock()` | Placement rules are tested without a layout engine. Measuring reads layout only after resizes, navigation, a navigation-bar size change (`ResizeObserver`), and DOM changes until the bar is found. |
| Split button | One click toggles ghost mode, the most frequent action. The options sit one click away without making the frequent action two clicks. |

## Permissions

| Permission | Why |
| --- | --- |
| `storage` | Settings and the kill switch |
| host `https://www.instagram.com/*` | Content script, and reading the active tab's URL for the popup's "Copy clean link" quick action |
| hosts `https://*.cdninstagram.com/*` and `https://*.fbcdn.net/*` | Fetch the selected photo or video from the extension background when saving to Gallery |
| `downloads` | The Downloads feature (added 2026-12-07, see "Downloads" below) |

There are no `tabs`, `cookies`, `clipboardWrite`, `webRequest` or `notifications` permissions. `tabs.sendMessage` (the popup asking the content script for the account) and `tabs.create` (opening the dashboard at Profiles and accounts, or at the Watchlist card from Instagram, through `OPEN_DASHBOARD` with an allow-listed section) need none. Watchlist tells you about changes in the page and the dashboard rather than through system notifications, so it needs no extra permission. Clipboard writes happen inside user clicks. Keyboard shortcuts are manifest `commands`, which need no permission. Features added on 2026-12-09 (Chat tools, Find in lists, Follow requests log, Notification history, Accent color, the Ghost mode additions and the story archive) added no permission. Firefox declares `data_collection_permissions: none`.

## Downloads

Decision (2026-12-07): downloads use the browser's `downloads` API from the background, requested as a required permission.

- **Local downloads** use the browser’s downloads API for completion status, cancellation, and failure recovery. The browser streams the file into its downloads folder.
- **Why required, not optional:** `permissions.request` cannot be called from a content script, so an optional permission would send users to the dashboard before their first download. Revisit if reviewers object.
- **Finding the files** (`src/instagram/media-api.ts`): Instagram Web plays videos from `blob:` URLs, so the page never holds a downloadable video file. On a click, the content script converts the post's shortcode to its media id and makes one same-origin GET to Instagram's media-info endpoint, the one the web client itself uses, with the session's cookies. No credentials are read or stored. The answer is cached in a bounded map (50 entries, 10 minutes), only one request runs per item at a time, and every request pauses after a 429 (30 s, doubling to 15 minutes). In Firefox the request uses `content.fetch` so it is sent as the page's own.
- **Saving** (`src/core/downloads/`): the background `DownloadManager` takes a job (up to 20 files), runs at most 3 downloads at once across tabs, and retries network interruptions up to 3 attempts with 1 s and 2 s backoff. Expired links (`SERVER_*`) and disk errors fail at once with a reason. A cancel in the browser's own download list cancels the whole job. Job state is saved to `storage.session` after every change, so a stopped service worker resumes from the browser's download events. Only `https` URLs on Instagram's media hosts and relative, traversal-free file names are accepted (`isDownloadStart`), and only from Instagram tabs.
- **Progress:** the manager reports per-file completion ("2 of 5"). Byte progress inside one file would need polling `downloads.search`, which CLAUDE.md rules out, so a single file shows an indeterminate spinner.
- **History** (`src/features/downloads/history.ts`): what was saved is recorded under `accountDataKey(account, 'downloads')`, with shortcode, owner, file count and time but no URLs. It holds at most 300 records and is never written without a confirmed account. It powers the "downloaded before" mark.
- **Gallery saves** (`src/core/gallery/save-media.ts`) use the same media lookup. The extension background fetches explicit, validated CDN URLs with credentials omitted and redirects blocked, then imports one file at a time into the confirmed account’s IndexedDB Gallery. The job reports partial saves and observes the Gallery file size and item limits. The handler accepts requests from TheGram’s top-level Instagram content script.

## Quick access

Presets are data (`src/core/settings/presets.ts`) applied with one validated write (`setSettings`). Before applying, the dashboard shows how many settings a preset would change (`presetChanges`). Favorites and recently changed settings are interface preferences kept outside settings profiles (`quick:*` keys), because they describe how this person uses the dashboard rather than how Instagram should behave for an account. Recent changes are recorded by the shared `saveSetting`, so every switch in the popup and dashboard feeds them.

### Dashboard pages and first run (2026-12-10)

The dashboard is a set of pages, one top-level section shown at a time, chosen by the URL hash (`activePage`, `showActivePage` in `src/entrypoints/options/main.ts`). It used to be one page of about 15,000 px. A hash naming a feature or any element inside a section opens that section's page, so existing links (`#feature-…`, `#history`, search results) keep working. Search spans every page. Feature sections are grouped by where they act on Instagram (`CATEGORIES`, with a one-line summary each); `FEATURE_ORDER` sets the order inside a section and `OPTION_GROUPS` labels runs of options inside the longer cards. `tests/catalog-layout.test.ts` keeps these in step with the catalog. A feature that is off says so once in its card; the per-option dependency note stays for screen readers, and outside the card (search results, popup) it carries a "Turn on …" button.

First run: the background marks `quick:welcome` pending only on `onInstalled` with reason `install` and opens `options.html#welcome`; updates never show it. The welcome card offers Standard (no change) and three presets (`PRESETS`), and records `done` when one is applied or skipped.

### When the extension is reloaded under an open tab

Chrome does not always tell an old content script that its extension was reloaded (seen live 2026-12-10). The content script therefore treats the first sign as final: an "Extension context invalidated" rejection, `browser.runtime.id` gone when the tab becomes visible or is pressed (event-driven, no timer), or WXT's own `onInvalidated`. It then stops every feature, silences the diagnostics console, and shows a short note offering to reload the tab (`src/ui/reload-note.ts`).

## App lock

Decision (2026-12-08): App lock runs outside the feature host, in its own content script at `document_start`. A lock that the global kill switch or a failing feature could remove would mean little. Starting at `document_start` means Instagram is never painted before the lock state is known. The state is two `storage.local` items read by every surface: the configuration (salt, iterations, check value, time limit) and the unlock time. Each Instagram tab, the popup, the dashboard and the Gallery follow them live. The background only adds "locked on browser start". No new permission is used: `storage.session` would hide the state from content scripts in Chrome without an access-level change, and `alarms` and `idle` would be new permissions. The passcode is typed only into extension pages. Since 2026-12-10 (owner's request) the Instagram cover frames one of them, `unlock.html`, so you can unlock without opening the popup: a cross-origin frame inside the closed shadow root, which Instagram's scripts cannot read. It is the only web-accessible resource, matched to www.instagram.com only; its scripts load from the extension's own origin and need no exposure. The cost is that Instagram could detect TheGram by probing that URL; the frame is not sandboxed, because a sandboxed frame loses the extension storage the passcode check reads. While waiting for the first read, Instagram is held hidden without the cover, and it is shown after 1.5 s if storage never answers, so TheGram cannot make Instagram unusable.

## Persistent identifiers survive renames

Decision (2026-12-12): names that stored data depends on are never renamed: `storage.local` keys, the Gallery's IndexedDB name (`instahost-gallery`), the sealed check text in `src/core/gallery/crypto.ts`, and the backup format name. Renaming InstaHost to TheGram changed three of them, and existing app locks then refused the right passcode. New values may be added, but the old ones stay accepted (`LEGACY_CHECK_TEXTS`, `LEGACY_BACKUP_FORMATS`). Regression tests pin the old strings.

## Gallery storage

Decision (2026-12-08): the Gallery keeps media in IndexedDB, in the extension's own origin. CLAUDE.md allows IndexedDB only where requirements justify it. Media files do: `storage.local` holds JSON, with no efficient place for blobs of hundreds of megabytes. Everything else (settings, history, Watchlist, usage) stays in `storage.local`. `src/core/gallery/store.ts` hides the database behind `GalleryBackend`. Unit tests use `MemoryBackend`, because happy-dom has no IndexedDB and a shim would add a dependency. The real IndexedDB is exercised by the smoke test in both browsers. An item and its file are written in one transaction, so neither can exist without the other.

Protected collections use WebCrypto only: PBKDF2-SHA-256 with 310,000 iterations produces a non-extractable AES-256-GCM key, and each value is sealed with a fresh IV. Nothing secret is stored: neither the passcode nor the key, only a sealed check value. Keys live in the Gallery page's memory, never in storage or in another page. The Gallery is a separate page rather than a dashboard section, so a large media grid never weighs on the settings page.

## Settings backups

`src/core/settings/backup.ts` defines a versioned JSON format (`thegram-settings`, version 1; files saved as `instahost-settings` before the rename still import) that holds settings and account links only. Encryption uses WebCrypto: PBKDF2-SHA-256 with 600,000 iterations (OWASP's 2023 figure for SHA-256) and AES-GCM-256, with a fresh random salt and IV per file. The password lives only in the form field and is cleared afterwards. Imports pass through the same validation as stored settings (`resolveValues`, `normalizeDirectory`), so a crafted file cannot write unknown keys. Import merges rather than replaces, so a mistaken import never deletes data.

## Video control strip

`src/instagram/video-strip.ts` gives each video one row of TheGram buttons beside Instagram's mute toggle. Video speed and picture in picture add their buttons to it, ordered by `STRIP_ORDER`, instead of each measuring the player. A player layout change is fixed there and in `VIDEO_SELECTORS`. Each feature removes only its own buttons; the strip goes with its last button.

## Shared visual language

Each running feature injects its own stylesheet, and several include the shared `.ih-control` rules, which start with `all: unset`. A feature that restyles its own control must therefore use `.ih-control[data-thegram-control="…"]`, not the attribute alone. Otherwise a later feature's copy of the shared rules wins the specificity tie. Story tools' fixed button was rendered in place until the smoke test caught this on 2026-12-08.

A shadow host styled with `:host { display: … }` ignores its `hidden` attribute unless the stylesheet also says `:host([hidden]) { display: none }`. Full-window hosts must either use `pointer-events: none` (page menu, Confirm actions) or that rule, and should be attached only when shown. Follower analysis' dialog briefly left an invisible layer over the whole page; the smoke test caught it on 2026-12-08 before any release.

Charts follow the dataviz skill. Follower growth (`src/ui/growth-chart.ts`) is two small multiples rather than one chart with two lines: follower and following counts differ in scale, and a dual axis is never used. Each chart has one series, so it needs no legend: the label names it. The line uses the neutral text ink, because the design system reserves its one violet accent for "on", the active ghost state and focus. The palette validator's categorical checks do not apply to a lone neutral ink; its contrast check passes. Lines and gridlines are SVG in a stretched viewBox with non-scaling strokes. Labels, dots and the tooltip are HTML positioned in percent, so text never distorts, and the numbers are also available as a table.

`src/ui/tokens.css` defines typography, spacing, radius, color and motion tokens shared by the popup and dashboard. The injected-control stylesheet uses the same values. Motion is limited to short opacity and color transitions and is disabled under `prefers-reduced-motion`.

## P1 additions (2026-12-09): design notes

- **Ghost mode: hold, keep, release.** The page-world shim still answers a held signal with a fake success at once, so Instagram's page never waits. It now also keeps a closure that can send that exact request later through the original `fetch`, `XMLHttpRequest` methods or `sendBeacon`, never through its own wrappers, so a released signal is never held twice. It keeps at most 20, for 30 minutes, with up to 16 KB of address and body text for matching. The isolated world asks for one with a synchronous `RELEASE_EVENT` and gets a synchronous `RELEASED_EVENT`, like the existing ping. The alternative, letting the next signal through, was rejected: Instagram sends the read and seen requests once, so there would be nothing to let through.
- **Ghost mode: config per page.** Exceptions are applied in the isolated world (`effectiveConfig`), which posts a new config to the shim when the address, the chat's header or a list changes. The shim stays ignorant of lists and accounts. The cost is a race for signals sent late after a navigation, recorded in COMPATIBILITY.md.
- **Lists stay with settings profiles.** New lists (`ghostStoryAllow`, `ghostChatAllow`, `pinnedRecipients`) use the existing `list:<profile>:<name>` storage, the username validation of `ACCOUNT_LISTS`, the dashboard list editor and backups. Per-account records (hidden chats, opened chats, watched stories, follow requests, notifications, archived stories) use `accountDataKey`, so forgetting an account deletes them.
- **No moving Instagram's nodes.** Ordering (sidebar order, pinned people) is done with an attribute and a CSS `order`, which leaves React's tree alone and is undone by removing the attribute. It shows only where the parent is a flex or grid container; that is a live check, not a reason to move nodes.
- **Pinned people learn names (2026-12-10).** Live, the Share list shows display names only. Rather than ask the user to type each pinned person's name, the name is read from the pinned person's chat header when that chat is opened and stored per account under `pinnedNames` (`accountDataKey`, so forgetting an account removes it). Only usernames on the pinned list are stored, unpinning drops the name, and each chat is read once per visit.
- **Find in lists, Notification history.** Both recognize Instagram's dialogs by shape (profile links, a heading), not by class names. Notification history remembers the panels it found and reads later rows from them, so a DOM batch elsewhere on the page is never searched for panels; writes are batched to one per second and the last batch is written when the feature stops.
- **Keyboard shortcuts.** Browser-level shortcuts are manifest `commands`, handled in the background; the command list lives in `src/core/commands.ts`, which has no imports because `wxt.config.ts` reads it at build time. No permission is needed.
- **Story archive.** It reuses Downloads' background Gallery save (`SAVE_TO_GALLERY`), including its checks (Downloads on, not paused, not locked, known account), instead of a second path into IndexedDB.
- **Live previews.** Dashboard previews are `RowHandle`s that render samples from the profile's values; they import only pure formatting code (`formatDate`, `FONT_STACKS`, catalog constants), never a content-script module.

## Testing strategy

A running feature's scope must not grow with page activity: anything registered per element is either delegated to the document, owned by the element, or released when the element leaves. `Scope.registeredCount` and `FeatureHost.registeredCounts()` expose the size, and `tests/bounded-scopes.test.ts` checks every feature alone and all together through repeated rounds of posts and navigation. Collections of elements outside a scope, such as Video speed's changed videos and Exact dates' marked times, drop entries that are no longer connected on each DOM flush.

| Layer | Tool | Why |
| --- | --- | --- |
| Pure logic (URLs, search, settings, ghost-mode recognition) | Vitest | Fast, deterministic, and runs in CI. |
| Content-script behavior | Vitest + happy-dom with synthetic fixtures (`tests/fixtures/instagram.ts`) | No authenticated Instagram access is available. Fixtures model the structures the selectors rely on (posts, reels, the navigation bar, Instagram-like color variables) and are reused by the smoke test. The content runtime is tested with the real settings store on WXT's fake browser storage. |
| Packaged build in real browsers | `scripts/smoke-browsers.mjs` with `puppeteer-core` and the locally installed Chrome and Firefox | Proves the built output installs and runs: content scripts on their real match pattern (both worlds), clipboard, kill switch, keyboard operation, accounts, OLED colors, ghost mode at the network layer, and restart persistence in Chrome. Requests to `https://www.instagram.com/` are answered from the fixtures and recorded, every other request is aborted, so Instagram is never contacted. |
| Live Instagram | Manual, signed-in | The only evidence that the fixtures match reality. Listed per feature in FEATURES.md and TESTING.md. |

`npm test` runs Vitest through `scripts/vitest.mjs`, which spells every path it hands Vitest with an upper-case Windows drive letter: the working directory, the Vitest CLI path and npm's path variables. A mixed spelling makes Vite load Vitest twice (see TESTING.md).
