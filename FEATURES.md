# TheGram feature tracking

This file records source coverage, feasibility, implementation and verification for every behavior TheGram tracks.
Feasibility is tracked separately from implementation and verification. A rendered toggle is never evidence that a feature works.

## Sources and audit path

| Source | Location | Read on |
| --- | --- | --- |
| RyukGram feature audit (SCInsta inheritance through v1.6.0) | [RyukGramAudit.md](RyukGramAudit.md) in the repository root | 2026-12-07 |
| Product requirements | [PRD.md](PRD.md) | 2026-12-07 |
| Upstream repository | https://github.com/faroukbmiled/RyukGram | 2026-12-07 |
| Upstream release bodies | https://api.github.com/repos/faroukbmiled/RyukGram/releases?per_page=100 | 2026-12-07 |

Upstream releases referenced (tag, page, publish date UTC):

| Tag | Release page | Published |
| --- | --- | --- |
| v1.1.4 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.1.4 | 2026-04-03 |
| v1.1.5.1 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.1.5.1 | 2026-04-10 |
| v1.2.0 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.2.0 | 2026-04-16 |
| v1.2.2 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.2.2 | 2026-04-24 |
| v1.3.0 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.3.0 | 2026-05-26 |
| v1.3.2 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.3.2 | 2026-06-19 |
| v1.3.3 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.3.3 | 2026-07-25 |
| v1.4.0 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.4.0 | 2026-09-09 |
| v1.4.5 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.4.5 | 2026-10-03 |
| v1.5.0 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.5.0 (URL inferred from the tag pattern; the API html_url was not captured) | 2026-10-23 |
| v1.5.1 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.5.1 | 2026-10-29 |
| v1.6.0 | https://github.com/faroukbmiled/RyukGram/releases/tag/v1.6.0 | 2026-11-22 |

### Other references

| Source | Location | Read on | Used for |
| --- | --- | --- | --- |
| Inssist ("INSSIST, Web Client for Instagram", Chrome extension by Slashed) | https://inssist.com/, https://inssist.com/feature-guides/how-to-watch-instagram-stories-anonymously, https://inssist.com/privacy, https://inssist.com/support/billing, https://chromewebstore.google.com/detail/inssist-web-client-for-in/bcocdbombenodlegijagbhdjbifpiijp | 2026-12-07 | Comparison only; no behavior is copied |

What the Inssist audit showed:

- **Confirms TheGram's approach.**
  - Inssist's "Ghost mode for stories" and "Ghost mode for DM" work by "Request Blocking" and "WebSocket Patching", the technique `privacy.ghost-mode` uses.
  - Its entry point is a button on the left inside Instagram's interface ("Assistant+", then "Ghost"), as TheGram's in-page ghost button (`privacy.ghost-button`).
- **Where TheGram differs on purpose.**
  - Inssist's ghost mode is paid (Pro, $14.5 a month or $145 lifetime, per Instagram account) and needs an Inssist account.
  - Inssist keeps billing and DM-manager data on its servers, collects anonymous usage events, and sends AI requests to OpenAI.
  - It claims ghost mode is "completely invisible", with no stated limitations.
  - TheGram is free, local and account-free, and labels ghost mode unverified until a two-account check.
- **Inssist features that map to inventory rows here:** "Ad blocker" (`filter.ads`), video "Stop, resume, change volume, mute" controls (`reels.playback-controls`), "Instagram post downloader" and "Bulk profile downloads" (`dl.*`, `dl.save-all-profile`), "Unfollowers tracking" and "Followers export" (`analyzer.*`), "Dark mode for Instagram" (`theme.oled`), and "DM templates" (new row `dm.templates`).
- **Out of scope by CLAUDE.md**, not added:
  - cloud scheduling and "publish from the cloud" (needs a backend);
  - "Growth autopilot" (automated actions on the user's account);
  - "AI image generation" and "Connect to AI Agents" (remote services);
  - paid tiers and Inssist accounts.
- **View-once media:** Inssist names no view-once feature. Its guide offers "Peek at photos and videos sent in DMs anonymously". TheGram declines anything that defeats view-once or disappearing media; see `dm.view-once-limits`.

### Coverage limits

- The audit's v0 section comes from SCInsta's current README and the audit itself calls it approximate.
- The audit collapses near-duplicates and states that the release notes run to several hundred bullets. The inventory below is a first pass over the audit summary and is **not exhaustive**.
- Checked against the full upstream release pages on 2026-12-07:
  - link-related bullets (copying links, tracking removal, domain replacement, external opening) in every release listed above;
  - theme bullets of v1.2.2 and v1.3.0, read at https://github.com/faroukbmiled/RyukGram/releases/tag/v1.2.2 and https://github.com/faroukbmiled/RyukGram/releases/tag/v1.3.0 (quoted under `theme.oled`);
  - seen, read-receipt and typing bullets of v1.1.4, v1.1.5.1, v1.2.0 and v1.3.3 and of the README feature list, read at their release pages and https://github.com/faroukbmiled/RyukGram (quoted under `privacy.ghost-mode`).
- Every other row comes from the audit summary alone and must be checked against its release page before implementation. This includes `adv.setting-profiles`, which is implemented from the audit summary and the PRD.
- Upstream build and distribution mechanics (sideload patch, dylib build mode) are listed under "Not product behaviors" and are not tracked as features.

## Status vocabulary

- **Feasibility**: direct support · browser equivalent · partial support · unavailable on Instagram Web · incompatible with security and privacy · unassessed
- **Implementation**: not started · in progress · implemented
- **Verification**: none · fixture-tested (synthetic DOM in Vitest) · browser smoke-tested (the built package installed in a named browser version, driven against synthetic markup served at the `https://www.instagram.com/` URL; Instagram is not contacted) · live-verified (a named browser version on instagram.com with a signed-in account)

Partial and unavailable entries must have a matching section in [COMPATIBILITY.md](COMPATIBILITY.md).

## Assessed entries

### core.kill-switch: Global extension kill switch

- Sources: PRD "Advanced functionality: Global extension kill switch"; PRD core acceptance check 7; RyukGram v1.3.2 "a kill switch for every tweak option" (per-option switches are tracked separately as `adv.per-option-kill-switch`)
- Feasibility: direct support
- Behavior: one switch in the popup and the dashboard pauses TheGram everywhere. Every running feature on every open Instagram tab is stopped. Stopping removes injected controls and styles and releases observers, listeners and timers. Account detection stops as well, so nothing observes the page while paused. Popup quick actions are disabled while paused. The toolbar badge shows `OFF`. Turning the switch back on detects the account again and restarts the features that are enabled.
- Settings: `global.killSwitch` (stored in `local:global`, not per profile)
- Implementation: implemented (`src/core/feature-host.ts`, `src/core/settings/store.ts`, popup, dashboard, background badge)
- Verification:
  - Fixture-tested: `tests/feature-host.test.ts`, `tests/copy-clean-link.test.ts`
  - Browser smoke-tested (`npm run smoke`, 2026-12-07) in Chrome 156.0.8078.48 and Firefox 161.0.1. Pausing from the popup with the keyboard removed every injected node and style live, the badge showed `OFF`, the native Share control still received clicks, and resuming restored the buttons.
  - Live Chrome 2026-12-11: pass from the real popup: 29 TheGram nodes to 0, badge `OFF`, Instagram usable, all back on resume. Live Firefox: pending.
- Remaining manual check: PRD check 7 on instagram.com in Firefox. With a copy-link button visible on a feed post, pause TheGram from the popup. Confirm the button disappears without a reload and that Like, Comment and Share still work. Resume and confirm the button returns.

### links.copy-clean-link: Copy clean link for posts and reels

- Sources:
  - RyukGram v1.1.5.1 "Strip tracking params from shared links (igsh, utm)"
  - RyukGram v1.2.0 "Default tap action: added copy URL, repost, and view mentions options"
  - RyukGram v1.4.0 "Link tracking removal strips Instagram's new igsi parameter and works on links using a custom domain" and "Shared links now have the same tracking parameters removed as links opened in the browser"
  - PRD Privacy "Tracking parameter removal"
- Feasibility: browser equivalent. RyukGram rewrites the link that Instagram's own share sheet copies. On Instagram Web, TheGram adds its own copy control instead of rewriting the native "Copy link" action. The user gets the same result: a canonical `https://www.instagram.com/p/<code>/` or `https://www.instagram.com/reel/<code>/` link with every query parameter and fragment removed, which covers `igsh`, `igshid`, `igsi` and `utm_*`.
- Options (independently configurable):
  - `copyCleanLink.enabled`: master switch for the feature
  - `copyCleanLink.inPosts`: button beside feed posts and post pages (requires the master switch)
  - `copyCleanLink.inReels`: button beside reels in the Reels viewer (requires the master switch)
  - The popup quick action "Copy clean link" for the active tab follows the master switch and the global kill switch
- Behavior details:
  - The link is resolved when the button is clicked, never cached on the button, so recycled DOM nodes copy the link of the content they currently show.
  - Username-prefixed links (`/<user>/p/<code>/`), `/reels/<code>/` viewer links and `/tv/<code>/` links are canonicalized. `/reels/audio/…` and other non-media paths are rejected.
  - Clipboard writing uses `navigator.clipboard.writeText`, with a fallback to a temporary text area and `execCommand('copy')`. The result is announced in a polite live region.
  - Reels-viewer items are recognized only on `/reels/…` and `/reel/…` routes, so the "Like" heart in the Messages composer is never mistaken for a reel.
  - The dashboard has a live preview: paste any link and see the clean version.
- Implementation: implemented (`src/features/copy-clean-link/`, `src/instagram/urls.ts`, `src/instagram/media.ts`, popup quick action, dashboard preview)
- Verification:
  - Fixture-tested: `tests/urls.test.ts`, `tests/copy-clean-link.test.ts`, `tests/popup-quick-action.test.ts`
  - Browser smoke-tested (`npm run smoke`, 2026-12-07) in Chrome 156.0.8078.48 and Firefox 161.0.1. The content script added one button per post on the synthetic feed page, and clicking it put `https://www.instagram.com/p/SMOKE111/` on the clipboard from a link carrying `utm_source` and `igsh`. Turning off "Show beside feed posts" with the keyboard removed the buttons live. In Chrome the setting survived a browser restart.
  - Live Firefox 162 (2026-12-11): the button sits after Share on feed posts and Reels; the popup's Copy clean link on a post page copied `https://www.instagram.com/p/<code>/`. A post on its own page and in the post dialog had no button (no `<article>` there); fixed with `postBlockFor` (`tests/post-page.test.ts`), live pass in Firefox. Live Chrome: the in-page button was seen on the feed during the 2026-12-10/11 rounds; the post-page fix is not re-checked in Chrome.
- Remaining manual checks (both browsers, signed-in session):
  1. Feed: a button appears after the Share icon of each post and copies `https://www.instagram.com/p/<code>/` with no query string.
  2. Reels tab: a button appears in the action column of the current reel. After scrolling to the next reel, it copies that reel's `/reel/<code>/` link.
  3. Turning off `inPosts` or `inReels` in the dashboard removes only the matching buttons, without a reload.
  4. Navigating feed → reels → messages → feed leaves exactly one button per post.
  5. Opening the comments of a reel and a Messages thread containing videos adds no extra buttons.
  6. The markup assumptions in `tests/fixtures/instagram.ts` (article, labelled Like/Share icons, timestamp permalink, Reels item with a video and an action column) match live Instagram. Fix `src/instagram/selectors.ts` if they do not.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#links-copy-clean-link).

### links.strip-tracking-native: Rewrite Instagram's native "Copy link" output

- Sources: RyukGram v1.1.5.1 "Strip tracking params from shared links (igsh, utm)"; v1.4.0 "Shared links now have the same tracking parameters removed as links opened in the browser"
- Feasibility: unassessed. Instagram Web may write to the clipboard with the async Clipboard API, which raises no `copy` event that an extension could rewrite. This needs a live investigation.
- Implementation: not started. The user-facing outcome is currently delivered through `links.copy-clean-link`.

### links.strip-tracking-opened: Direct outside links

- Sources: RyukGram v1.1.5.1 "Strip tracking from browser links"; v1.4.5 "Strip tracking menu — Manage tracking removal for shared and opened links, choose which parameters to remove"; PRD Privacy "External link handling" and "Tracking parameter removal".
- Feasibility: browser equivalent
- Behavior:
  - Instagram Web sends outside links (bio links, links in captions and messages) through `l.instagram.com/?u=<address>&e=<token>`, which records the click. With "Direct outside links" on, these links point straight at the address, also `l.facebook.com` and `/linkshim/` forms.
  - "Remove tracking tags" (on) also removes `utm_*`, `fbclid`, `gclid`, `igshid`, `igsh`, `mibextid`, `mc_cid`, `mc_eid`, `_hsenc`, `_hsmi` and `si`. Other parameters, the path and the fragment are kept.
  - Links are rewritten as they appear, so hovering, copying and middle-clicking show the real address. A capture-phase click handler opens the real address in a new tab even when Instagram has rendered the redirect again, and the click never reaches Instagram.
  - Only `http` and `https` addresses are used; anything else is left as Instagram made it.
  - **Trade-off, stated in the dashboard:** Instagram's redirect also checks links against Meta's list of harmful sites. With this on, that check is skipped, so the feature is off by default.
  - Off restores every rewritten link's original address.
- Options: `directLinks.enabled` (off), `directLinks.stripTracking` (on)
- Implementation: implemented (`src/features/direct-links/`; `queryWithin` in `src/instagram/query.ts` also covers links added on their own)
- Verification:
  - Fixture-tested: `tests/direct-links.test.ts` (redirect forms, refusal of other hosts and non-http addresses, tracking removal, off by default, rewrite and restore, keeping tags when asked, later links, the click opening the clean address without reaching Instagram, ordinary links untouched).
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: a redirect link became `https://shop.example/item?id=7`, without `utm_source` and `fbclid`, and off restored it. The step first failed in Firefox only: spreading `URLSearchParams.keys()` throws inside Firefox content scripts, so the tags stayed. The names are now read with `forEach`.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: open a profile with a bio link and confirm that the link points straight at the site and opens in a new tab. Check a link in a message. Confirm that `l.instagram.com` is still the redirect host.

### links.strip-menu: Choose which tracking parameters to remove

- Sources: RyukGram v1.4.5 "Strip tracking menu … choose which parameters to remove", "Embed domains and tracking parameters now support multi-select deletion"
- Feasibility: unassessed. `links.copy-clean-link` removes every parameter, so there is currently nothing to choose. A parameter list is needed only if a feature keeps some parameters.
- Implementation: not started

### links.domain-replace: Replace the domain in shared links with an embed domain

- Sources: RyukGram v1.1.5.1 "Replace domain in shared links with preset or custom embed domains"; v1.2.2 "Shared link embed presets: added eeinstagram.com and vxinstagram.com"; v1.4.0 "…works on links using a custom domain"
- Feasibility: unassessed. This would be an option layered on `links.copy-clean-link`, and the presets would need review against third-party privacy expectations.
- Implementation: not started

### links.open-external: Open links in an external browser

- Sources: RyukGram v1.1.5.1 "Open links in external browser"; v1.4.5 fix "Links open in the external browser again when that option is enabled"; PRD Privacy "External link handling"
- Feasibility: unassessed. On the web the comparable behavior is unwrapping `l.instagram.com` redirect links and opening them in a new tab.
- Implementation: not started

### links.open-from-popup: Open a pasted link or @username

- Source: v1.2.2 and v1.6.0 "Open an Instagram link or username from the clipboard via Search" (`links.clipboard-open`).
- Feasibility: browser equivalent. Reading the clipboard without a paste would need the `clipboardRead` permission, which TheGram does not request (CLAUDE.md: minimum permissions). Pasting into the popup's search does the same with one keystroke.
- Behavior:
  - In the popup's search, a pasted Instagram post, reel, story or profile link (from any Instagram host), or a typed `@username`, replaces the setting results with "Open …". Enter or the Open button opens it in a new tab and closes the popup.
  - The address is rebuilt from the parsed parts, so tracking parameters (`igsh`, `utm_*`) never reach the new tab.
  - A bare word stays a settings search ("reels" is not a username). Reserved Instagram paths (`@explore`, `/accounts/…`), other sites and look-alike hosts are not offered.
- Options: none. It is part of the popup's search and opens only what you pasted.
- Implementation: implemented (`openTarget` in `src/instagram/urls.ts`, the popup's search in `src/entrypoints/popup/main.ts`)
- Verification:
  - Fixture-tested: `tests/urls.test.ts` (handles, posts and reels, profiles and stories from any Instagram host, refusal of bare words, reserved paths, other sites, look-alike hosts and other schemes).
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: a pasted profile link with `igsh` offered "Open @smoke.someone", Open asked for `https://www.instagram.com/smoke.someone/`, and "reels" still listed settings. The tab itself was not opened, because the harness never contacts Instagram.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: paste a profile link and a reel link copied from Instagram's Share menu into the popup, press Enter, and confirm that the right page opens in a new tab and the popup closes.

### links.copy-story: Copy story links

- Sources: RyukGram v1.6.0 "copying story links" (audit); "The story action button lists every link in a story, tracking removed, to open, copy or share"; PRD Stories "Copy story links"
- Feasibility: unassessed
- Implementation: not started. `src/instagram/urls.ts` does not yet parse `/stories/<user>/<id>/`.

### core.account-isolation: Per-account configuration and account detection

- Sources: PRD Advanced "Per-account configuration"; PRD Controls and privacy "separate local data by Instagram account"; PRD core acceptance check 4; CLAUDE.md "Keep configuration and history and protected content local and isolated by Instagram account" and "Apply the same cleanup when changing accounts"
- Feasibility: direct support
- Behavior:
  - The content script reads the signed-in username from Instagram's navigation bar. It finds the bar through its Explore and Reels links (not localized), then reads the profile link that shows a profile picture. Cookies, storage and network responses are never read.
  - Features start only once the account is known, using the settings profile linked to that account.
  - On an account change every feature stops at once and restarts with the new account's profile.
  - Without a navigation bar for 5 seconds (for example a story opened from a link), features start with the most recently seen account's settings and `account: null`, which forbids per-account data.
  - Every feature receives the confirmed account. Per-account data must be stored under `accountDataKey(account, …)`.
  - The kill switch also stops account detection.
  - The popup shows the account of the Instagram tab it is opened over (asked from the content script), or the most recently seen account.
  - The dashboard lists accounts with their profile and offers **Forget**: the account's link and every `acct:<account>:` key are removed and its profile is kept. An account forgotten while a tab shows it is registered again without restarting features.
- Implementation: implemented (`src/instagram/account.ts`, `src/core/content-runtime.ts`, `src/core/accounts/`, `src/core/settings/store.ts`, popup, dashboard)
- Verification:
  - Fixture-tested: `tests/account-detect.test.ts`, `tests/content-runtime.test.ts` (PRD check 4 at fixture level), `tests/accounts-directory.test.ts`, `tests/settings-store.test.ts`
  - Browser smoke-tested (`npm run smoke`, 2026-12-07) in Chrome 156.0.8078.48 and Firefox 161.0.1 on two synthetic accounts:
    - the popup named the account, and the content script answered the popup's message;
    - the second account started with its own defaults, and the first kept its change after switching back;
    - re-linking an account from the popup changed the Instagram tab live.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks (both browsers, two Instagram accounts):
  1. With account A signed in, open the popup on an Instagram tab and confirm it shows `@A`, "On this tab".
  2. Turn off "Show beside feed posts" for A. Switch to account B with Instagram's own account switcher and confirm the post buttons are present for B. Switch back and confirm they are gone for A.
  3. Confirm the navigation-bar markup matches `navBar()` in `tests/fixtures/instagram.ts`: a profile link `/<username>/` with an `img`, in the same container as `/explore/` and `/reels/` links, in the wide and narrow layouts.
  4. Open a story URL directly in a new tab and confirm the page keeps working; TheGram falls back after 5 seconds.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#accounts-and-settings-profiles).

### adv.setting-profiles: Settings profiles linked to accounts

- Sources: RyukGram v1.4.0 "Setting profiles with colors, icons and links to accounts" (audit summary; the v1.4.0 release page was not re-read); PRD Advanced "Multiple settings profiles"; PRD Controls "profile selection" in the popup; PRD Privacy "Local privacy profiles"
- Feasibility: direct support for profiles and account links. Profile colors and icons are not implemented.
- Behavior:
  - A profile is a named set of settings. The `default` profile always exists, cannot be deleted and can be renamed.
  - The first account seen adopts `default`, so settings made before account detection are kept. Every later account gets its own profile (`acct-<username>`, named `@username`) starting from defaults.
  - The popup's **Settings profile** menu links the shown account to another profile.
  - The dashboard's **Editing settings for** menu chooses which profile the feature cards change.
  - **Profiles and accounts** in the dashboard creates, renames and deletes profiles and relinks accounts. Deleting a profile moves its accounts to `default`. Destructive actions ask for confirmation inline.
- Options: none yet. Colors and icons per profile are tracked here as not started.
- Implementation: implemented except colors and icons
- Verification: fixture-tested (`tests/accounts-directory.test.ts`, `tests/settings-store.test.ts`). Browser smoke-tested for the popup's profile menu in Chrome 156.0.8078.48 and Firefox 161.0.1. Dashboard profile management (create, rename, delete, forget) was rendered and screenshotted in Chrome only; it has no automated browser check yet. Live: pending.

### privacy.ghost-mode: Ghost mode (story views, read receipts, typing)

- Merges `stories.block-seen`, `dm.read-receipt-modes` (toggle mode) and `dm.no-typing`. They stay independently configurable as options.
- Sources, quoted from the pages read on 2026-12-07:
  - RyukGram v1.1.4: "Story seen receipt blocking (toggleable at runtime, no restart)"
  - RyukGram v1.1.5.1: "Read receipt modes (button / toggle)"
  - RyukGram README: "Turn off typing status, the vanish swipe, and view once limits"
  - SCInsta (audit v0): "no typing status", "hidden story seen receipts"
  - PRD Privacy: "Configurable read receipt controls where supported", "Typing and activity visibility controls", "Story visibility preferences"
- How Instagram Web sends these signals: not documented by Instagram. The identifiers come from three independent open-source projects, read on 2026-12-07. All are unverified by TheGram on live Instagram.
  - https://github.com/Chocapikk/instagram-story-research (README). Story seen is `PolarisStoriesV3SeenMutation`. DM read is `useIGDMarkThreadAsReadMutation` and `useIGDMarkThreadAsReadValidationMutation`, the latter said to be sent from a SharedWorker. Typing is a realtime WebSocket frame on `gateway.instagram.com` and `edge-chat.instagram.com` with `is_typing`, `typing_activity` or `indicate_activity`.
  - https://greasyfork.org/en/scripts/472077-instagram-blind-stories/code: the older name `PolarisAPIReelSeenMutation`.
  - https://github.com/X2xuyu/Ghostory: the `PolarisStoriesV3SeenMutation` request, and answering the page with a synthetic 200.
  - Older REST path `/api/v1/stories/reel/seen` is listed as prior art in the first project.
- Feasibility:
  - Story views and typing: browser equivalent.
  - Read receipts: partial support. The validation request is reportedly sent from a SharedWorker, which a page script cannot reach in MV3.
- Behavior:
  - A page-world script installed at `document_start` wraps `fetch`, `XMLHttpRequest`, `navigator.sendBeacon` and `WebSocket.send`. It drops only requests and frames recognized from `src/instagram/signals.ts`, and answers a dropped request with a normal-looking 200.
  - Recognized signals that arrive before the account's settings are known wait for them, so nothing leaks while the page loads or the account changes. After 15 seconds without settings they are sent, so a broken TheGram cannot break Instagram.
  - A WebSocket frame carrying message text is never treated as typing.
  - Turning ghost mode or an option off, pausing TheGram, or unloading it lets every signal through again, live.
  - The popup's Quick actions has a Ghost mode switch. On an Instagram tab it shows how many story views, read receipts and typing signals were held back on that tab, or asks to reload a tab opened before TheGram was installed or updated.
- Options (independently configurable):
  - `ghostMode.enabled`: master switch, off by default
  - `ghostMode.storySeen`: hide story views (requires the master switch, on by default)
  - `ghostMode.dmRead`: hide read receipts (requires the master switch, on by default)
  - `ghostMode.typing`: hide typing (requires the master switch, on by default)
- Not implemented yet, tracked in the inventory: manual mark-as-seen with an allow-list (`stories.manual-seen`, `dm.manual-seen`), keeping stories visually unseen (`stories.keep-unseen-visual`), hiding your online presence (`dm.active-status-dot`), anonymous live viewing (`live.anonymous`).
- Implementation: implemented (`src/features/ghost-mode/`, `src/entrypoints/ghost.content.ts`, `src/instagram/signals.ts`, popup quick switch and status)
- Verification:
  - Fixture-tested: `tests/ghost-shim.test.ts`, `tests/ghost-mode.test.ts`, `tests/feature-host.test.ts` (idle hook), `tests/search.test.ts`. The tests cover recognition, holding, dropping, the fail-open limit, every transport, error resilience, account changes, the kill switch and unloading. Three mutation checks are listed in TESTING.md.
  - Live, Chrome (2026-12-10): the owner reported that Ghost mode works as seen from another account. Not itemized per signal; Firefox live is not checked (TESTING.md, "Live").
  - Browser smoke-tested (`npm run smoke`, 2026-12-07) in Chrome 156.0.8078.48 and Firefox 161.0.1, observed at the network layer of the synthetic page:
    - with ghost mode off, the story view, read receipt and typing frame were sent;
    - after a keyboard switch in the popup, none reached the network, Instagram's page got 200s, and an unrelated GraphQL request still went out;
    - the tab reported 1 of each held back;
    - the kill switch and turning ghost mode off let them through again.
  - Live Chrome: pending. Live Firefox: pending. **The effect on what another account sees is unverified.**
- Remaining manual checks (both browsers; account A on this browser, account B on another device):
  1. With ghost mode on, A views B's story. B confirms A is not in the viewer list. Repeat with ghost mode off and confirm A appears, to prove the check itself works.
  2. B sends A a message. A opens the chat with ghost mode on. B confirms there is no "Seen". Note whether A's own inbox shows the chat as read.
  3. A types in the chat with ghost mode on. B confirms no typing indicator appears.
  4. In A's DevTools Network panel, confirm the requests named in `src/instagram/signals.ts` are the ones Instagram sends. Look for other requests that report the same activity, including from the SharedWorker (chrome://inspect/#workers or about:debugging). Update `signals.ts` and the fixtures together.
  5. Use Instagram normally for a few minutes with ghost mode on (feed, stories, messages, reels) and confirm nothing breaks and no errors repeat in the console.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#ghost-mode).
- Added 2026-12-08: option `ghostMode.recentSearch` ("Don't save my searches", off by default). It holds back `/api/v1/fbsearch/register_recent_search_click/` (REST path, modeled and unverified), so profiles, tags and places opened from search are not added to Instagram's Recent list (`search.no-recent`). It is not a signal to other people, so the ghost button's status line names it only while it is held back.
- Additions 2026-12-09 (`src/features/ghost-mode/page.ts`, shim changes in `shim.ts`):
  - The shim keeps the last 20 held-back HTTP signals for 30 minutes and, on request (`RELEASE_EVENT`), sends the newest one whose address or body contains a given id, as Instagram made it (fetch, XHR with its method and headers, beacon). Typing frames are not kept.
  - "Let chosen people see me" (`ghostMode.exceptions`, on): lists `ghostStoryAllow` and `ghostChatAllow` per settings profile; the config sent to the shim follows the page (`effectiveConfig`). Limit: a signal Instagram sends late, after you moved to another page, follows the new page.
  - "Mark as read" button in chats (`ghostMode.chatButton`, on), "Mark a chat read when I reply" (`ghostMode.readOnReply`, off), "Show chats I opened as read" (`ghostMode.localRead`, on), "Show stories I watched as seen" (`ghostMode.dimWatched`, on); Story tools' "Mark as seen".
  - Fixture-tested (`tests/ghost-extras.test.ts`, 17 tests). Live: pending; whether Instagram's mark-read and story-seen bodies carry the thread and media ids that matching relies on is modeled.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): a read-receipt request made in the page world is held, and "Mark as read" sends exactly one request.
- Review fix 2026-12-09: exceptions read the chat's other person without the inbox column, its Notes or your own account (`threadPeer`), so an exception cannot apply to the wrong chat.
- Browser smoke-tested 2026-12-09 (headless Chrome 156.0.8078.48 and Firefox 161.0.1, synthetic pages): "Mark a chat read when I reply" releases the chat's held read receipt when a message is sent.
- **Live, Chrome, 2026-12-09** (signed-in account, TheGram build of that day): with Ghost mode on, opening a chat left it unread in the inbox and the ghost panel counted read receipts held back, so the read-receipt request names in `src/instagram/signals.ts` match live Instagram. Still unverified from the other person's side (needs a second account). "Mark as read" sits first in the chat bar beside the header's info button. "Show chats I opened as read" marked the open chat's row; on live markup the mark is kept in memory by title and dropped when the row's text changes.

### privacy.ghost-button: Ghost button on Instagram

- Sources:
  - user direction, 2026-12-07: "ghost mode as a button in bottom left corner stays forever embedded like it was an actual button";
  - CLAUDE.md "Put contextual controls beside the relevant media or conversation or story and let users disable each control separately";
  - RyukGram v1.1.5.1: "Read receipt modes (button / toggle)" and "Story seen button mode (button / toggle)", quoted from the release page read on 2026-12-07;
  - Inssist's in-page "Ghost" control (see Other references).
- Feasibility: direct support
- Behavior:
  - A 48px-wide split button above Instagram’s More button. The ghost toggles the mode and shows the held-back count for this tab. The chevron opens the settings panel and its exact totals.
  - The panel has no OLED switch: OLED dark is always on, Full OLED (user direction, 2026-12-07).
  - Placement (`placeDock`) depends on the layout:
    - full sidebar and collapsed rail: the same compact button, aligned to the More icon. It retains its position while More’s row changes height or is briefly replaced. If a native control occupies that spot, it moves to a clear space;
    - narrow window: above the bottom tab bar;
    - no navigation bar (story viewer, login): the window's corner.
  - The panel opens beside the sidebar when space allows. It keeps its position while the sidebar expands or collapses. Placement follows navigation changes and settles after sidebar layout changes.
  - Rendered in a shadow root on `<html>`, outside Instagram's React tree: Instagram's CSS cannot restyle it and re-renders cannot remove it. Its clicks and keys stop at its host, so Instagram's own listeners never see them.
  - Re-renders in place from the host's live state (`ctx.onState`), so pressing it never rebuilds it or loses focus. Settings are written to the shown account's profile.
  - Escape closes the panel and returns focus to the chevron, and a click elsewhere closes it. Opening it from the keyboard moves focus inside; a mouse click does not.
  - On a tab opened before TheGram was installed or updated, it says to reload.
  - Pausing TheGram or turning the feature off removes it completely.
- Options: `ghostButton.enabled` (on by default)
- Implementation: implemented (`src/features/ghost-button/`, `FeatureContext.state()` and `onState()` in the feature host, `DOCK_SELECTORS` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/ghost-button.test.ts`, `tests/ghost-button-placement.test.ts`
  - Browser smoke-tested in Chrome 156.0.8078.48 and Firefox 161.0.1: see TESTING.md for the run
  - Chrome and Firefox UI audit on 2026-12-08 checked that Ghost stays compact and More stays clickable on each sampled frame of sidebar expansion and collapse.
  - Live Chrome reports showed a cut-off Ghost button, flicker and a covered More control. The updated placement awaits a signed-in recheck in Chrome and Firefox.
  - Live Chrome 2026-12-11: the button sat compact above More on the feed, Explore, Reels and Messages, and toggled Ghost mode. **Failed, fixed:** it stayed on top of Instagram's Notifications panel, because opening Search or Notifications removes the icon rail and draws the panel over it. The button now hides while the rail is gone (checked after clicks and keys, and when placement runs) and returns when the panel closes; checked live. A hit test at the dock's spot was tried first and dropped: it hid the button wherever it sat beside the rail (caught by the browser smoke test). Regression test in `tests/ghost-button.test.ts`.
- Remaining manual checks (both browsers, signed in):
  1. On the feed and in Messages and Reels, confirm that More remains clickable and Ghost stays compact above it.
  2. Move the pointer between the sidebar, Ghost and the options panel. Confirm that both the button and panel stay steady as the sidebar opens or closes.
  3. Open a story from a link. The button sits in the bottom-left corner and does not cover the story's controls.
  4. Turn ghost mode on with the button, view a story, and confirm the count increases and the panel shows "1 held" for story views.
  5. Press Tab from Instagram's sidebar to reach the button, then press Enter and Escape.

### filter.clean-feed: Clean feed (sponsored, suggested, Meta AI, Threads)

- Merges `filter.ads` (feed part), `feed.hide-suggested-posts`, `filter.suggested-accounts`, `filter.meta-ai` (buttons and prompts), `filter.threads-button` and `feed.hide-threads-posts` (promotions). Each stays its own option.
- Sources, quoted from pages read on 2026-12-07 (README, v1.2.0, v1.3.0, v1.4.0; the v1.3.2, v1.4.5 and v1.6.0 pages could not be fetched that day, so their bullets are unchecked):
  - README: "Hide ads and Meta AI"; "Hide the whole feed, or just suggested posts, accounts, reels, threads, and Facebook cards"; "Hide suggested accounts and searches, trending, the explore grid, sensitive covers, and surveys"; "Hide the Threads button"
  - v1.3.0: "Hide ads — per-surface toggles (Feed, Stories, Reels, Explore & Search, Shopping) under a master switch"; "Hide Meta AI now also suppresses the "Try free AI creation tools" feed unit"
  - v1.4.0: "Hide the Threads button in the profile header"
  - Inssist: "Ad blocker"
  - PRD Content filtering: "Sponsored content removal", "Suggested post removal", "Suggested account removal", "Meta AI interface removal", "Threads promotion removal"
- Feasibility: partial support. The feed is covered. Ads in stories, reels, Explore and shopping, surveys, and Facebook cards are separate rows, not done yet.
- Behavior:
  - Items vanish with no placeholder ("as if nothing happened", user direction 2026-12-07):
    - posts whose top text includes the label "Sponsored", or "Suggested for you" / "Suggested posts";
    - "Suggested for you" blocks of accounts, recognized as the nearest ancestor holding at least two Follow buttons and no post;
    - elements labelled "Meta AI";
    - links to threads.com or threads.net.
  - One attribute plus one stylesheet does the hiding. Turning the feature off or pausing TheGram removes the attribute, so everything returns at once without a reload.
  - Only added subtrees are examined. A post whose element Instagram reuses for a normal post is shown again.
  - A caption that merely mentions these words is not matched, because only an element whose whole text is the label counts.
- Options: `cleanFeed.enabled`, `cleanFeed.sponsored`, `cleanFeed.suggestedPosts`, `cleanFeed.suggestedAccounts`, `cleanFeed.metaAi` (on by default) and `cleanFeed.threads` (off by default: it also removes the Threads entry from Instagram's own sidebar, which is navigation, not a feed insert)
- Implementation: implemented (`src/features/clean-feed/`, `CLEAN_FEED` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/clean-feed.test.ts`, which covers PRD check 6 at fixture level.
  - Browser smoke-tested in Chrome 156.0.8078.48 and Firefox 161.0.1 (2026-12-07): an inserted sponsored post was hidden by default, and a keyboard toggle in the dashboard brought it back and hid it again. This is PRD check 6 on a synthetic page.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks (both browsers, English interface): scroll the feed until a "Sponsored" post and a "Suggested for you" post or block would appear, and confirm they do not. Turn the feature off in the dashboard and confirm they appear without a reload. Confirm no normal post from an account you follow is ever hidden.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#clean-feed).
- Added 2026-12-08: `cleanFeed.sensitive` (off), for `media.skip-sensitive-covers`. It presses Instagram's own reveal button ("See post", "See photo", "See video", "See reel") only when a whole-text "Sensitive content" label sits within four levels of it, never beyond the button's own post. Each button is pressed once per feature run. Instagram's own Sensitive content setting still decides what is shown at all. English labels only.
- Added 2026-12-08: `cleanFeed.lives` (off), for `filter.lives`. It hides stories-tray items that carry a whole-text "LIVE" badge (English). Lives elsewhere, such as a live banner in the feed, are not recognized yet.
- Fixed 2026-12-13 (owner's report: "doesn't show newer feed when scrolled for too long", and the feed "moves up and down like it's haunted"):
  - Posts are now examined the moment Instagram inserts them, before the page paints (`DomWatcher.subscribe(…, { immediate: true })`). Before, a hidden post was drawn at full height for about 60 ms and then collapsed, and Instagram's feed, which keeps measuring its posts, jumped.
  - The end of the feed: once the followed accounts' posts run out, Instagram sends only suggested posts, all hidden, so the page stopped growing and Instagram stopped loading. While hidden posts arrive at the end and the reader is within two screens of it, TheGram dispatches a `scroll` event on the page after 600 ms, at most 4 times in a row (`FEED_END`). Then, or when nothing new arrives 2.5 s after a nudge, a note after the feed says "Instagram has nothing new from accounts you follow. TheGram hid N suggested or sponsored posts after this", with "Show suggested posts", which shows suggested posts and reels on this page until the feature restarts. Sponsored posts stay hidden. A shown post resets the count and removes the note. Home (`/`) only.
  - New option `cleanFeed.endNote` ("Note at the end of the feed", on, needs `cleanFeed.enabled`); the nudges stay on without it.
  - Fixture-tested: `tests/clean-feed.test.ts` ("no jumping, and the end of the feed", 6 tests) and `tests/dom-watcher.test.ts` (2 tests). The pre-paint test fails with the immediate subscription removed, and 4 end-of-feed tests fail without the nudge.
  - Live Chrome and Firefox: pending. Manual check: scroll Home past "You're all caught up" until only suggested posts would follow. The page should hold still, the note should appear at the end, and "Show suggested posts" should bring them in and let the feed keep loading. Whether a dispatched `scroll` event makes Instagram load more is not verified, because Instagram's loader is not modeled. If it does not, the note appears after 2.5 s instead.
- Fixed 2026-12-14, 1.0.3 (owner's report after 1.0.2: the feed "glitches out" and "moves the posts by itself"). **Found live in Chrome** on the owner's account. Instagram's Home feed is a virtual list (`PolarisIGVirtualList`, estimated item size 800 px, overscan 3). Its size cache stores each post as the distance from its top to the next post's top. A `display: none` post reports a top of 0 (the top of the screen), so the posts next to hidden ones were stored as 1691 px instead of 744, or as -468 px. The list then placed its padding wrong: the page jumped 1452 px on its own, scrolled into blank padding, or stopped scrolling.
  - Hidden posts and blocks (`sponsored`, `suggested-post`, `suggested-reels`, `ai`, `suggested-accounts`) now stay in place: `height: 0`, no margin, padding or border, `overflow: hidden`, `visibility: hidden`, `contain: strict` (`IN_PLACE_REASONS`). Meta AI, Threads and live tray items are still `display: none`.
  - Live Chrome, with the same rules injected into the page on the shipped 1.0.2 build: 8 scrolls down and 5 back up each moved exactly 800 px, nothing moved on its own, and the size cache matched every rendered post's real height (16 hidden of 46 items). Hidden posts' videos stayed paused. With `display: none` on the same page: a 1452 px jump on its own, wrong cached sizes, and a blank screen at the bottom of the padding.
  - Fixture-tested (`tests/clean-feed.test.ts`, "hides feed items in place…", fails with the old rules). Smoke (headless Chrome and Firefox) now checks that the hidden post has no height and sits right after the post before it.
  - The end-of-feed note no longer shows while Instagram's spinner is on screen (`CLEAN_FEED.feedLoader`, `[role="progressbar"][data-visualcompletion="loading-state"]` in `main`). With the spinner shown, the quiet wait repeats up to `FEED_END.loaderWaits` (3) more times, then the note shows anyway. Live, the 1.0.3 build had shown "Instagram has nothing new…" during a slow fetch, and the note vanished when posts arrived. Fixture-tested (fails without the check).
  - **Live Chrome, the 1.0.3 build itself (2026-12-14, reloaded on chrome://extensions with real input):** 12 long scrolls, 59 items with 25 hidden. The size cache matched every rendered post, the screen was never blank, and every move went forward by at most one scroll's distance. With the spinner check, the note never appeared while posts were still loading.
  - **Live Firefox 162, the 1.0.3 build (2026-12-14, temporary add-on from `.output/firefox-mv3`, real mouse wheel, page read through the Web Console):** hidden posts computed to `display: block`, `height: 0px`. Over 26 wheel rounds down and 4 up, to 75 items past "You're all caught up", the size cache matched every rendered post, the screen was never blank, and nothing moved on its own. A rAF probe over 5,731 frames saw no post shift on screen and no scroll more than 1.5 s after a wheel event. The note never showed while Instagram's spinner did.
  - Found there, not fixed: below Instagram's "Suggested Posts" heading, posts from accounts you don't follow (with a Follow button, such as 9to5mac) carry no "Suggested for you" label of their own, so "Hide suggested posts" leaves them. They come after the note's point, so the feed does not stop either.
- Additions 2026-12-09 (PLANS.md P1 1b): "Hide suggested reels" (`cleanFeed.suggestedReels`, on) hides posts and rows headed "Suggested reels" or "Reels for you"; "Hide posts marked as AI" (`cleanFeed.aiPosts`, off) hides posts with Instagram's "AI info" label. Labels in `CLEAN_FEED` in `src/instagram/selectors.ts`, modeled. Fixture-tested (`tests/cheap-extensions.test.ts`); live check pending.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): "Hide posts marked as AI" hides an "AI info" post live and leaves others; off shows it.
- **Live, Chrome, 2026-12-09** (signed-in account, TheGram build of that day): posts are `article`; two "Suggested for you" items were hidden on the feed; no "Sponsored" post appeared during the check.

### filter.distractions: Fewer distractions (counts, autoplay, stories tray, Explore grid)

- Merges `feed.hide-counts`, `feed.disable-autoplay` (feed videos), `feed.hide-stories-tray` and `explore.hide-grid`. Each stays its own option.
- Sources:
  - README, as quoted under `filter.clean-feed`: "Hide suggested accounts and searches, trending, the explore grid, sensitive covers, and surveys". The Explore grid row comes from here.
  - The stories tray and autoplay rows come from the first-pass inventory's v0 (README) rows. Hide counts comes from its v1.2.0 row. Their exact upstream wording was not re-read for this entry.
  - Inssist and the PRD have no direct equivalent. The PRD's Content filtering list covers feed inserts, not these.
- Feasibility: partial support.
  - Counts, autoplay, the tray and the Explore grid each have a browser equivalent.
  - Comment counts in "View all N comments" links stay visible, because hiding the link would remove the way to open the comments.
  - Reels and story videos still autoplay by design. Only videos inside feed posts and post pages wait.
- Behavior:
  - **Counts** (on once the feature is on):
    - hides a number whose element sits within three levels of a Like, Comment, Share or Repost icon, with no photo, video or timestamp in between. This covers the reels action column and counts beside post icons;
    - hides the "1,234 likes" or "Liked by x and others" line, found from its `liked_by` link;
    - leaves a number in a caption alone.
  - **Autoplay** (on once the feature is on): a feed video pauses as it starts, unless the user clicked or pressed a key inside the same post within the last 1.5 s. A video the user started may keep restarting after scrolling. A recycled video element loading new content asks again.
  - **Stories tray** (off by default): on Home only, the smallest container holding every story item, widened up to three levels while it holds no post. Profile highlights (`/stories/highlights/…`) are never matched.
  - **Explore grid** (off by default): at exactly `/explore/`, the grid is hidden and a note takes its place: "Explore is hidden", one sentence, and a "Show Explore this time" button. The button shows the grid until the next navigation and moves focus to the first post link. Search and hashtag pages under `/explore/` are untouched.
  - Its hiding uses its own attribute (`data-thegram-quiet`), separate from Clean feed's, so stopping one feature never undoes the other's hiding.
  - Turning it off or pausing TheGram brings everything back without a reload and removes the note. Videos it paused stay paused.
  - **Home feed** (off by default, added 2026-12-08): at `/`, the feed is covered by the same kind of note ("Your feed is hidden", "Show the feed this time") until the next navigation.
  - **Highlights** (off by default, added 2026-12-08): the list holding a profile's `/stories/highlights/` links, or their smallest common container, is hidden. It is never widened, so the post grid beside it stays.
- Options: `distractions.enabled` (off by default), `distractions.counts` and `distractions.autoplay` (on), `distractions.storiesTray`, `distractions.exploreGrid`, `distractions.homeFeed` and `distractions.highlights` (off)
- Implementation: implemented (`src/features/distractions/`, `DISTRACTIONS` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/distractions.test.ts`.
  - Browser smoke-tested in Chrome 156.0.8078.48 and Firefox 161.0.1 (2026-12-07): off by default; a keyboard toggle in the dashboard hid a like count but not a caption number, and toggling again showed it.
  - Autoplay, the tray and Explore are fixture-tested only. The synthetic videos cannot play.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks (both browsers, English interface):
  - Turn on all four options.
  - On Home: confirm no story circles and no like counts, and that feed videos stay still until clicked and then play normally.
  - Open a reel: confirm the counts beside Like, Comment and Share are gone and the buttons still work.
  - Open Explore: confirm the note appears and "Show Explore this time" brings the grid back.
  - Turn the feature off and confirm everything returns without a reload.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#fewer-distractions).
- Addition 2026-12-09: "Hide who you know" (`distractions.socialContext`, off) hides "Followed by …" and "… liked this" lines and the avatars beside them, never the post or profile. Fixture-tested (`tests/cheap-extensions.test.ts`); live check pending.

### reels.playback-speed: Video speed

- Covers the speed part of `reels.playback-menu` and of the story playback menu (`stories.playback-controls`), plus `reels.remember-speed`.
- Sources, quoted from pages read on 2026-12-07:
  - README: "Playback menu for speed, seek, next and previous, sound, and picture in picture"; "Story playback menu for speed, seek, next and previous, sound, and picture in picture"
  - v1.4.0: "Playback controls for stories with speed, seek and pause, held from the ⋯ or speaker button or opened from the story menu"
  - Audit summary for v1.4.5: "remembered playback speed" (that release page could not be fetched on 2026-12-07)
  - PRD Reels: "Playback speed", "Remembered playback preferences"; PRD Stories: "Playback speed and seeking"
- Feasibility: browser equivalent. One speed button replaces RyukGram's hold-to-open playback menu; seek and picture-in-picture remain separate rows.
- Behavior:
  - A dark translucent pill ("1×") sits beside Instagram's own mute toggle on every video, reel and story, drawn and sized like that control, clear of the tagged-people button and the reel caption. At 1× it appears only while the video is hovered or the button has keyboard focus; once the speed is changed it stays visible.
  - Clicking it, or Enter, steps through 1×, 1.25×, 1.5×, 2× and 0.5×. The speed applies to every video on the page and to each new video when it loads or starts.
  - Its clicks never reach Instagram's own play/pause handler.
  - With "Remember my speed", the speed is kept for the confirmed account (`acct:<account>:videoSpeed`); nothing is stored without a confirmed account.
  - Turning it off removes the buttons and puts every changed video back to 1×.
- Options: `videoSpeed.enabled` and `videoSpeed.remember` (both on by default)
- Implementation: implemented (`src/features/video-speed/`)
- Memory (2026-12-08): videos sped up and later removed by Instagram (Reels recycles players while scrolling) are no longer kept for the reset on stop; each DOM flush drops disconnected ones.
- Verification:
  - Fixture-tested: `tests/video-speed.test.ts`
  - Browser smoke-tested in Chrome 156.0.8078.48 and Firefox 161.0.1. The button changed a synthetic reel's speed to 1.25× and aligned with the mute toggle while clearing the caption and audio credit.
  - Live Chrome (2026-12-10): **failed on the shipped build, fixed.** On Reels, feed videos and stories the button showed on hover but could not be clicked: Instagram's tap-to-pause layer (a sibling branch several levels above the video, whose wrappers set `z-index: 0`) covered the strip. `videoAnchor` now climbs to the highest same-size positioned wrapper (up to 20 levels, stopping at one holding a second video), so the strip stacks above that layer (`tests/video-anchor.test.ts`). With the controls moved there in the live page, the button was on top on a reel, a feed video and a story, and a real click set a reel to 1.25× without pausing it. The rebuilt extension itself is not yet reloaded and re-checked. Live Firefox: pending.
  - Live Chrome 2026-12-11: feed videos carry speed, picture-in-picture and seek bar. **Failed, fixed:** Explore's hover previews also got speed and picture-in-picture buttons on the tiles. A video inside a post or reel link and outside an `<article>` or dialog is a grid preview (`isGridPreview`, `VIDEO_SELECTORS.previewLink`) and gets none; checked live, test `tests/grid-preview.test.ts`.
- Remaining manual checks: after reloading the rebuilt extension, on a reel, a feed video and a story, hover the video. The button appears beside the mute toggle without covering any of Instagram's controls (tags, caption, audio credit). It changes the speed audibly and does not pause the video. After a reload, the remembered speed applies. Confirm the mute toggle's label matches `VIDEO_SELECTORS.audioControl`.

### reels.video-controls: Video controls

- Merges `reels.persistent-scrubber`, the seek part of `stories.playback`, `stories.pip`, the picture-in-picture part of `reels.hold-controls-pip`, `media.always-mute` and `reels.no-auto-unmute`. Each is its own option.
- Sources:
  - README (read 2026-12-07): "Playback menu for speed, seek, next and previous, sound, and picture in picture"
  - Audit summary: v0 "Scrubber that stays visible", "No auto-unmute"; v1.4.0 "Always mute", "Hold controls with picture-in-picture"; v1.5.0 "PiP in stories"
  - PRD Reels "Persistent playback controls", "Seek and scrubber"; PRD Media "Picture-in-picture"; PRD Stories "Playback speed and seeking"
- Feasibility: browser equivalent
- Behavior:
  - **Seek bar** (on): a native range input along the bottom edge of every video, reel and story player, 3px tall, growing to 5px with a thumb and a "0:12 / 0:45" label on hover or focus. Its accessible name is "Seek video" and its value text reads "0:12 of 0:45". Dragging or clicking jumps; with focus, the arrow keys skip 5 s and Home/End jump to the ends. Its pointer and key events stop at the document in the capture phase, so Instagram never pauses, likes or skips a story because of it. It stays hidden until the video has a finite duration.
  - **Picture in picture** (on): a 28px button in the video control strip, left of the speed button, shown on hover or focus like it. It opens or closes picture in picture for that video and shows "pressed" while open. It is not shown where pages cannot request picture in picture (older Firefox versions; Chrome 156 and Firefox 161 both allow it, per the smoke test).
  - **Start every video muted** (off): each newly loaded source is muted once; the user can unmute the current one.
  - **Show when a reel was posted** (off, added 2026-12-08): when a reel starts playing in the Reels viewer, its media answer is fetched once and cached. A pill at the top left of the player shows "3 days ago · Dec 5, 2026", or the date alone after 30 days. The reel is found from the nearest ancestor of the video that names it.
  - **Show the song on a reel** (off, added 2026-12-08 on the owner's request, row `reels.music-info`): from the same cached media answer as the date, a pill button "♪ Song – Artist" (or "Original audio – creator") under the date. Click copies the name and the label reads "Copied" for 1.5 s. It uses the credit Instagram gives the reel and does not listen to the audio, so a reel with no credit shows nothing. One request serves date and song.
  - Turning it off removes every control; videos keep their time and mute state.
- Options: `videoControls.enabled`, `videoControls.seekBar`, `videoControls.pip` (on), `videoControls.alwaysMute`, `videoControls.reelDate`, `videoControls.reelMusic` (off)
- Implementation: implemented (`src/features/video-controls/`, shared strip `src/instagram/video-strip.ts`)
- Verification:
  - Fixture-tested: `tests/video-controls.test.ts` (seek, keys, isolation from Instagram handlers, picture in picture with a stubbed API, mute per source, cleanup).
  - Fixture-tested (song, 2026-12-08): `tests/reel-music.test.ts` and `tests/media-api.test.ts` (credit parsing for songs, original sounds and posts; off by default makes no request; one request for date and song; no credit shows nothing and asks once; a refused request leaves the reel alone; click copies and stays away from Instagram's handlers; recycled player; off, feature off, kill switch and cleanup). Not in the browser smoke test yet. Field names (`clips_metadata.music_info.music_asset_info`, `original_sound_info`) are modeled, not captured live.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: named seek bar on a synthetic reel; picture-in-picture button present in the strip (both browsers report support). Seeking itself is fixture-tested only, because the synthetic video has no media.
  - Live Chrome (2026-12-10): **failed on the shipped build, fixed** (same cause as Video speed: Instagram's tap layer covered the seek bar and the picture-in-picture button, so a click on the bar paused or resumed the reel instead of seeking). With the controls placed by the new `videoAnchor`, the seek bar, speed and picture-in-picture buttons were on top on a reel, a feed video and a story, and a real click at a quarter of the bar moved a 44 s reel to about 11 s while it kept playing. The rebuilt extension itself is not yet reloaded and re-checked. Live Firefox: pending.
- Remaining manual checks: on a reel, a feed video and a video story, drag the seek bar and use the arrow keys. The video jumps, and the story neither pauses nor advances. In Chrome, open and close picture in picture. Turn on "Start every video muted", unmute a reel, scroll to the next, and confirm it starts muted.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#video-controls).
- Addition 2026-12-09: "Keyboard shortcuts" (`videoControls.keys`, on): K pause or play, M mute, J and L 5 seconds back or forward, on the video being watched (a playing video in view first, else the largest visible one). Keys in text fields and message boxes are never taken. Fixture-tested (`tests/cheap-extensions.test.ts`); live check pending: Instagram's own mute icon may not follow M.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): M mutes and unmutes the video in view; the song pill shows a synthetic credit after the reel plays and goes when turned off.

### dl.posts: Downloads

- Merges `dl.posts`, `dl.reels`, the feed and reels part of `dl.buttons`, `dl.manager`, `dl.retry`, `dl.background`, and parts of `dl.hd`, `dl.hud`, `dl.progress` and `dl.duplicate-check`. Stories, highlights, profile pictures, audio, quality selection, filename prefixes and Save All remain separate rows.
- Sources:
  - README (read 2026-12-07): "Download posts, reels, stories, and profile pictures"
  - Audit summary: v1.1.4 "Download buttons on feed, reels and stories", "Non-blocking download progress pill"; v1.3.0 "Download manager", "Live progress percentage", "Auto-retry", "Background downloads"; v1.4.0 "Duplicate checks before saving"
  - PRD Media and downloads: "Download accessible and permitted posts, reels…", "Carousel support", "Parallel download manager", "Progress indicators", "Automatic retries", "Duplicate detection", "Download history"; PRD core check 5
- Feasibility: browser equivalent (needs the `downloads` permission; ARCHITECTURE.md, "Downloads")
- Behavior:
  - A download button sits after Share (and after Copy clean link when shown) in each post's action row and each reel's action column. In other interface languages it falls back to a labelled button at the end of the post.
  - Clicking opens **Download locally** and **Save to Gallery**. Choosing either looks up the largest available version of each item once. Local downloads use the browser’s downloads folder. Gallery saves appear under **Not in a collection** for the detected account.
  - Local downloads show a spinner and file counts for carousels. A second click cancels a running local download. Gallery saves show their own progress and completion state.
  - When done it shows a check and announces "Saved" or "3 files saved". Failures name the reason (rate limited, not available, signed out, expired link, disk, partial) and the next click tries again.
  - With history on, saved posts are recorded for the confirmed account and their buttons read "Downloaded before. Download again".
  - **File names** (choice, added 2026-12-08), using the post's own date:
    - `someone_C1a2B3.jpg` (default);
    - `2026-12-08_someone_C1a2B3.jpg`;
    - a folder per account, `someone/2026-12-08_C1a2B3.jpg`;
    - `C1a2B3.jpg`.
    Bulk downloads from Profile tools follow the same choice.
  - **Voice messages** (on, added 2026-12-08): on `/direct/` pages, a download button is placed after each `audio` element whose source is a direct file on Instagram's media hosts. It saves the file as `voice_message_<time>.m4a` through the download manager. Voice notes played from `blob:` sources get no button.
  - **Audio button** (off, added 2026-12-08): on reels, a second button after the download button saves only the sound. It uses the highest-bandwidth audio-only file named in the answer's DASH manifest (`video_dash_manifest`), as `<owner>_<code>_audio.m4a`, with no re-encoding. A reel without a separate audio track says so. Audio downloads are not recorded in history.
  - Turning it off removes the buttons; downloads already handed to the browser finish.
- Options: `downloads.enabled`, `downloads.inPosts`, `downloads.inReels`, `downloads.voice`, `downloads.folder`, `downloads.history` (on), `downloads.audio` (off), `downloads.naming` (choice)
- Implementation: implemented (`src/features/downloads/`, `src/core/downloads/`, `src/instagram/media-api.ts`, `MEDIA_API` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/downloads.test.ts`, `tests/download-manager.test.ts`, `tests/media-api.test.ts`. They cover naming, the one-request lookup and cache, 429 backoff, the parallel limit, retry, cancel (including from the browser's list), expired links, restart recovery, URL and filename validation, per-account history and cleanup.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: the button sits after Share. A click makes exactly one media-info request, and the harness's empty answer is explained ("Couldn't read this post's files"). The download itself is not smoke-tested, because it would make the browser fetch from Instagram's CDN.
  - Live Chrome (2026-12-10): pass for a reel. The rail's Download opened the menu, "Download locally" saved a 4.2 MB MP4 to `TheGram/<author>/<date>_<shortcode>.mp4` with one video and one audio track. Rail buttons on Reels: one set per reel (6 reels), 60 px apart like Instagram's Save; the hidden Repost button took its count with it. Photo post, carousel, cancel and failure recovery: pending. Live Firefox: pending.
  - Live Firefox 162 (2026-12-11): pass for two feed reels (35.6 MB and 6 MB MP4 into `TheGram/<author>/`), cancel during a download (Firefox's list: "Canceled", no file left), and a photo post. **Bug found and fixed:** the photo first saved as `….heic` while holding JPEG bytes, because Instagram's CDN path ends in `.heic` and its `stp=dst-jpg…` parameter converts on the way out; the extension now follows `stp` (`extensionFor`, `tests/media-api.test.ts`) and the same post saved as `….jpg`. **Second fix:** a post on its own page (`/p/<code>/`) and in the post dialog has no `<article>`, so it got no button; such a post is now found from its own action row (`postBlockFor` in `src/instagram/media.ts`, `tests/post-page.test.ts`), live pass in Firefox. Carousel and offline retry: pending in both browsers.
- Remaining manual checks (PRD check 5, both browsers): download a photo post, a video reel and a 3-item carousel. Confirm the files open and have the expected names. Cancel a carousel midway and confirm the button returns to idle. Go offline mid-download and confirm the retry, then the failure message. Confirm the media-info endpoint and field names match `MEDIA_API` and `parseMediaInfo`.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#downloads).
- Addition 2026-12-09 (`gallery.audio-download`): the audio button opens the destination menu ("Save audio": Download locally, Save to Gallery).
- P2 and P3, 2026-12-09: Save to Gallery refused audio (only photo and video types were allowed), so the reel audio button's Save to Gallery would have failed; fixed, with tests. Button placement now reads every post's row before inserting (one layout per batch instead of one per post), with a batch test. Both smokes pass after the change.

### profile.tools: Profile tools

- Merges `profile.copy-info`, `profile.full-counts`, the tracker part of `profile.visit-history`, `dl.profile-picture` from the profile page, `profile.follow-indicator`, `dl.highlight-covers`, `dl.save-all-profile` and `profile.grid-overlays`. Each part is its own option except the picture, which lives in the profile menu.
- Sources:
  - Audit summary: v1.1.5.1 and v1.3.0 "Copy username, name, bio; copy all info"; v1.3.0 "Full follower and post counts", "Visited-profiles tracker"; v1.4.5 "private history with notes"; v0 and v1.2.0 "Save profile pictures"
  - PRD Profiles and analytics: "Profile information copying", "Full numerical statistics where available", "Local profile visit history"
- Feasibility: browser equivalent
- Behavior:
  - **Profile menu** (on): on a profile page (`/<name>/` and its reels, tagged and saved tabs), a 40px "Profile tools" button sits right after the username, outside any link around it. It opens an TheGram menu (`role="menu"`, keyboard operable, Escape returns focus) with these items:
    - Copy username
    - Copy profile link
    - Copy name
    - Copy bio
    - Copy all info (name and username, link, bio, exact counts)
    - View profile picture (added 2026-12-08, `profile.photo-zoom`): the full-size picture in TheGram's image viewer (`src/ui/image-viewer.ts`). This is a modal dialog on an opaque black backdrop. The picture fits the window, and you zoom with the buttons, the wheel, + and -, or a click on it (fit or 2×, up to 6×); 0 fits again. When zoomed in, drag it or use the arrow keys to move around. Escape, Close or the backdrop closes it and focus returns to the menu button; Tab stays inside. The address must pass the same CDN allow-list as downloads.
    - Download profile picture (full size, through the download manager)
  - Opening the menu makes one `web_profile_info` request, cached. Items needing that answer show "Loading…" and stay disabled until it arrives, or "Not available" if Instagram does not answer. Copy results show in the menu and are announced.
  - **Exact counts** (on): within the profile header, an element whose title is an exact number ("12,534") but whose text is abbreviated ("12.5K") shows the title instead. This uses an attribute and `::before` only, so Instagram's text nodes are never changed.
  - **Bulk downloads** (on, inside the menu, added 2026-12-08):
    - "Download highlight covers" saves the cover images shown on the profile (up to 20) in one job.
    - "Download the last 12 posts", "the last 50" and "all posts (up to 500)" read the profile's feed (`/api/v1/feed/user/<id>/`, 12 per page) with the follower-analysis pacing: 2.5–3.5 s between pages, and 429 pauses of 1, 3 and 10 minutes before stopping. Each post is then queued as its own job in the download manager, 3 files at a time. Names are as for Downloads.
    - Progress shows in the menu ("Downloading posts… 12 of 36"), and "Stop downloading posts" cancels what is left.
    - "Download the last 50 tagged posts" reads `/api/v1/usertags/<id>/feed/` the same way; each file is named after its post's own owner.
  - **Numbers on the post grid** (off, added 2026-12-08):
    - On a profile page, each grid post gets a small overlay with plays (reels) or likes, comments, and the date, plus a full sentence for screen readers.
    - The numbers come from the profile's user feed, 12 posts per request. Requests are made only while grid posts without numbers are on the page, 2.5 s apart, at most 10 per profile visit. Any error, including a 429, stops it for that visit.
    - Counts an owner hid (`like_and_view_counts_disabled`) or comments they turned off are not shown.
  - **Follows you** (off, added 2026-12-08): on another account's profile, one cached `web_profile_info` request (shared with the menu) reads `follows_viewer`. If it is true, a small "Follows you" label is placed after the username. Your own profile is never asked about.
  - **Visit history** (off): each navigation to another profile is counted for the confirmed account. Your own profile is not counted, and a repeat within 60 s is not counted again. It keeps at most 200 profiles. The dashboard's "Your history" section lists visits per account, with Forget and Clear.
  - Turning it off removes the button, closes the menu and restores the abbreviated counts.
- Options: `profileTools.enabled`, `profileTools.menu`, `profileTools.bulk`, `profileTools.fullCounts` (on), `profileTools.gridStats`, `profileTools.followsYou`, `profileTools.visitHistory` (off)
- Implementation: implemented (`src/features/profile-tools/`, menu `src/ui/page-menu.ts`, dashboard `src/entrypoints/options/history.ts`, `PROFILE` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/profile-tools.test.ts` (paths, placement, keyboard menu, one cached request, each copy, picture download message, unavailable answer, exact counts, per-account visits, cleanup).
  - The dashboard history section passed the UI audit in Chrome and Firefox (accessible names, contrast, targets); its data rendering is not unit-tested.
  - Viewer: `tests/image-viewer.test.ts` (dialog naming, focus to Close and back to the opener, zoom by buttons, keys and click within limits, focus kept when a button disables itself, panning only when zoomed and within bounds, Tab trap, Escape, backdrop, keys kept from Instagram, broken-image message, cleanup) and a Profile tools test. Smoke-tested in both browsers on a synthetic 1080px picture served by the harness: it fits the window, zooms, and Escape returns focus to the menu button. The UI audit found 0 issues on the open viewer. Reviewing the screenshot led to an opaque backdrop, because Instagram's page showed through behind the title.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161 on a synthetic profile page: the menu button opens a menu with the copy items, and "12.5K" followers renders as "12,534".
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: on a profile with over 10,000 followers, confirm the exact count shows and the button sits beside the username. Copy each item and paste it. Download the picture. Turn on visit history, visit two profiles, and confirm they appear under the right account in the dashboard.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#profile-tools).
- **Live, Chrome, 2026-12-09** (signed-in account, TheGram build of that day): the profile menu button and Follower analysis appear on profiles; a large profile showed the exact follower count from the count's tooltip; highlights and the grid were found.

### nav.simplify: Simplify Instagram

- Schedules (added 2026-12-08, `msg.messages-only-schedules`, PRD Messages "Scheduled focus profiles"): "When Messages-only mode applies" can be Always (default), Work hours (Monday to Friday, 9–17), School hours (Monday to Friday, 8–15), Evenings and nights (every day, 21–7, past midnight), or Weekends.
  - The schedule uses local time. One timer fires at the next edge, with no polling, and the navigation is trimmed or restored on the spot; Reels, Explore and Create stay hidden if chosen separately.
  - Fixture-tested in `tests/focus-schedule.test.ts` (edges, overnight, weekends, next edge, live switch at the edge, other trims kept).
  - Smoke-tested in Chrome and Firefox: with a schedule that did not apply at the time, Home stayed as usual; "Always" covered it.
- Merges the Reels, Explore and Create parts of `nav.hide-tabs`, `dm.hide-call-buttons`, `msg.messages-only` and part of `msg.hide-tabbar`, each its own option.
- Sources: audit summary v0 and v1.2.0 "Hide Feed, Explore, Reels, Create and Messages tabs"; v1.2.0 "Hide call buttons"; v1.2.0, v1.4.0 and v1.5.0 "Messages-only mode"; v1.2.2 "Hide the tab bar in Messages-only mode"; PRD Messages "Messages-only mode", "Hide call buttons and distracting interface components".
- Feasibility: browser equivalent
- Behavior:
  - Hiding uses one attribute of its own (`data-thegram-trim`) and one stylesheet; nothing is removed from the page.
  - Sidebar entries are found inside the navigation bar (`findNavigation`): Reels and Explore by href, Create by its label. The hidden element is the link's item wrapper, widened up to three levels while it holds no other control.
  - **Call buttons:** controls whose icon is labelled "Audio call" or "Video call" (and the "Start …" variants).
  - **Messages-only mode** hides Home, Search, Explore, Reels, Notifications and Create in the sidebar, keeping Messages, the profile and the More group. On `/`, `/explore/` and `/reels/` the page content is covered by a note, "Messages-only mode", with two buttons:
    - "Open messages" clicks Instagram's own Messages link, so navigation stays in the page;
    - "Show this page" reveals the content until the next navigation.
  - Turning it off or pausing restores everything without a reload.
- Options: `simplify.enabled` (off), `simplify.reelsTab` (on), `simplify.exploreTab`, `simplify.createTab`, `simplify.callButtons`, `simplify.messagesOnly` (off)
- Implementation: implemented (`src/features/simplify/`, cover `src/ui/page-cover.ts`, `SIMPLIFY` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/simplify.test.ts`.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: turning it on from the dashboard hid the Reels entry in the synthetic sidebar, and turning it off brought it back.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: turn on each option and confirm only the chosen sidebar entries disappear, in the wide sidebar, the icon rail and the narrow bottom bar. Open a chat and confirm the call buttons are gone. With Messages-only mode on, open Home and confirm the note, that "Open messages" opens the inbox without a reload, and that "Show this page" works once.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#simplify-instagram).
- Added 2026-12-08: `simplify.repostButton` (off) hides controls whose only labelled icon is "Repost" (`feed.hide-repost-button`).
- Addition 2026-12-09: "Sidebar order" (`simplify.navOrder`, Instagram's order) moves chosen entries to the top with CSS `order` on the entry list's children; four orders. Entries by href, the profile by the confirmed account. Fixture-tested (`tests/cheap-extensions.test.ts`); live check pending: the sidebar's list must be a flex container for the order to show.
- Additions 2026-12-09: "Hide the Save button", "Hide the Share button" (`simplify.saveButton`, `simplify.shareButton`, off), "Lock scrolling in Reels" (`simplify.lockReels`, off). Fixture-tested (`tests/larger-features.test.ts`).
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): "Messages first" gives the Messages entry a computed CSS order of -10; Instagram's order restores it.
- Review fix 2026-12-09: the Reels scroll lock leaves the wheel to a panel that scrolls on its own and holds no video, such as comments.
- Browser smoke-tested 2026-12-09 (headless Chrome 156.0.8078.48 and Firefox 161.0.1, synthetic pages): Save and Share leave posts while Like stays; "Lock scrolling in Reels" stops the wheel and the down arrow on Reels.
- **Live, Chrome, 2026-12-09** (signed-in account, TheGram build of that day): live labels are "Audio Call" and "Video Call" (capital C) and "Post" for Create; the selectors now include them, and "Hide call buttons in chats" hid both call buttons live.

### reels.limits: Reel limits

- Merges `reels.limit-count`, `reels.limit-time`, part of `reels.limit-weekday`, `reels.usage-dashboard` with its strict mode, and the exemptions of `reels.limit-exemptions`. The strict countdown is not done.
- Sources: audit summary v0, v1.4.5 "Reel count limit", "Reel limit by time", "Usage dashboard with strict mode"; v1.5.0 "Reel limits by weekday"; v1.6.0 "Limits with exemptions and a strict countdown"; PRD Reels "Reel consumption limits", "Daily and weekday schedules", "Strict focus mode", "Usage dashboard".
- Feasibility: browser equivalent
- Behavior:
  - Time counts while a Reels route (`/reels/…`, `/reel/…`) is shown and the tab is visible. Each distinct reel shortcode in the URL counts once per local day.
  - Usage is stored per confirmed account and day for 14 days (`acct:<account>:reelUsage`). Nothing is counted without a confirmed account.
  - There are no polling or page scans. Time is added up on navigation, visibility changes and `pagehide`. While a Reels page is visible, a single timeout of at most 15 s saves time, updates the counter and fires when the limit is due.
  - When the weekday or weekend minutes or the reel count are used up, the Reels page is covered: "Reels limit reached", "Go to Home" and, unless strict, "5 more minutes" (adds 5 minutes and 5 reels for today). Videos are paused and kept paused. Other pages stay usable.
  - An optional counter at the top of Reels pages shows "12 minutes · 8 reels left today".
  - **Exemptions** (added 2026-12-08): an "Accounts that don't count" list on the Reel limits card is kept per settings profile (`list:<profileId>:reelExempt`) and included in backups. While the reel the address names belongs to one of these accounts (its author link next to the reel), the clock stops and the reel is not counted.
  - The dashboard's "Your history" lists time, reels and extra minutes for each day, with Clear.
  - Turning it off or pausing lifts the cover at once.
- Options: `reelLimits.enabled` (off), `reelLimits.weekdayMinutes` (choice, 30), `reelLimits.weekendMinutes` (choice, same as weekdays), `reelLimits.reels` (choice, no limit), `reelLimits.strict` (off), `reelLimits.timer` (on). Choice settings were added to the settings core for this (ARCHITECTURE.md, "Settings storage").
- Implementation: implemented (`src/features/reel-limits/`)
- Verification:
  - Fixture-tested: `tests/reel-limits.test.ts`, with a fake clock.
  - Dashboard list rendered in the UI audit (0 issues).
  - Smoke-tested on the synthetic page in Chrome and Firefox (2026-12-08): the counter, the cover appearing when seeded usage runs out, "5 more minutes", removal when the feature is switched off, and no time counted while the tab is in the background.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: set 5 minutes and watch reels. The counter counts down, the page is covered at the limit, videos stop, "5 more minutes" works once and is absent in strict mode. Switch tabs and confirm the time stops. Confirm that Instagram changes the URL to `/reels/<code>/` per reel (the count depends on it).
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#reel-limits).

### adv.settings-backup: Backup and restore

- Sources: audit summary v1.1.5.1 "Settings export and import"; v1.3.2 "merging backups"; v1.3.3 "password-protected backups"; PRD Privacy "Password-protected backups"; CLAUDE.md "Use appropriate encryption and key management for protected data and backups".
- Feasibility: direct support
- Behavior:
  - The dashboard's "Backup and restore" section saves a JSON file (`thegram-settings-YYYY-MM-DD.json`) with the settings profiles, their changed values and the account → profile links. It never holds history, usage, downloads or anything from Instagram.
  - **With a password** (at least 8 characters, typed twice) the content is encrypted: PBKDF2-SHA-256 with 600,000 iterations and a random 16-byte salt derives an AES-GCM-256 key, used with a random 12-byte IV. The password and key are never stored; a lost password cannot be recovered. Without a password the file is readable JSON, and the section says so.
  - **Restore** reads a chosen file, asks for the password if it is encrypted, and validates everything: unknown settings, wrong types, unlisted choices and malformed profiles or accounts are dropped. A wrong password and an altered file are refused (AES-GCM authentication). Iteration counts outside 100,000–10,000,000 are refused. It then asks "Merge 2 settings profiles and 1 linked account into this browser?". Merging replaces profiles with the same id, adds new ones and relinks accounts; nothing local is deleted.
  - The file is created and read inside the dashboard. Nothing is uploaded and no permission is used.
- Implementation: implemented (`src/core/settings/backup.ts`, `exportSettings` and `importSettings` in `src/core/settings/store.ts`, `src/entrypoints/options/backup.ts`)
- Verification:
  - Fixture-tested: `tests/backup.test.ts` (plain and encrypted round trips, nothing readable when encrypted, wrong and missing passwords, tampering, foreign files, newer versions, iteration bounds, sanitizing, merge rules, export from one browser and import into another).
  - Dashboard section rendered in the UI audit.
  - Live Chrome and Firefox: the download and file picker are pending a manual check.
- Remaining manual checks: in each browser, save a protected backup and confirm the file downloads. In a fresh profile, import it with the password, confirm that a wrong password is refused, and confirm the profiles and settings arrive.

### stories.tools: Story tools

- Merges `links.copy-story`, `dl.stories` and `stories.view-mentions`, each its own option.
- Sources: README (read 2026-12-07) "Download posts, reels, stories, and profile pictures"; audit v0 and v1.1.4 "Download stories, including from the story overlay"; v1.6.0 "Copy story links"; PRD Stories "Copy story links", PRD Media "Download accessible and permitted … stories, highlights".
- Feasibility: browser equivalent
- Behavior:
  - On `/stories/…` pages only, a 40px "Story tools" button sits fixed in the bottom-right corner of the window. Its pointer and key events never reach the story viewer, so pressing it neither pauses nor skips. It opens TheGram's menu.
  - **Copy story link** copies `https://www.instagram.com/stories/<name>/<id>/` or a highlight's `/stories/highlights/<id>/`.
  - **Download story** looks the item up by the media id in the address (one cached media-info request) and saves its largest version as `TheGram/<owner>_story_<id>.<ext>` through the download manager. In highlights, whose address has no item id, it saves the largest photo or the direct video file the viewer shows. A `blob:` video cannot be saved and says so.
  - **List mentions** (added 2026-12-08): for a story item, opening the menu loads its media answer once (cached, and shared with Download) and adds "Open @name" for each account in its `reel_mentions`.
  - **Don't move on by itself** (off, added 2026-12-08): a video story is paused within its last 0.3 s, once per item (a reused video element that restarts near 0 counts as a new item), so the viewer waits. Photo stories run on Instagram's timer and still advance.
  - Results are shown in the menu and announced.
- Options: `storyTools.enabled`, `storyTools.copyLink`, `storyTools.download`, `storyTools.mentions` (on), `storyTools.holdAtEnd` (off)
- Implementation: implemented (`src/features/story-tools/`, `src/core/downloads/client.ts`, `MediaApi.mediaInfoByPk`, `STORIES` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/story-tools.test.ts`.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: on a story address, a fixed, named button opened "Copy story link" and "Download story". The first run caught a stylesheet-order bug (the button was not fixed), now fixed.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: open a story and confirm the address carries the media id (`/stories/<name>/<id>/`). Copy its link, download a photo and a video story, open a highlight and download a photo item. Confirm the button does not cover the reply box or the viewer's own controls in a narrow window.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#story-tools).
- Additions 2026-12-09: "Mark as seen" in the menu while Ghost mode holds story views; "Move on after a like or reply" (`storyTools.advance`, off); "Keep my stories in the Gallery" (`storyTools.archiveOwn`, off): one media request and one Gallery save per own story, remembered per account (`accountDataKey(account, 'storyArchive')`). Fixture-tested (`tests/ghost-extras.test.ts`, `tests/archive-and-notifications.test.ts`).
- Review fix 2026-12-09: the story archive makes no request while Downloads is off (the Gallery save would be refused).
- Browser smoke-tested 2026-12-09 (headless Chrome 156.0.8078.48 and Firefox 161.0.1, synthetic pages): a held story view is sent only when "Mark as seen" is chosen.

### filter.content: Hidden words and accounts

- Like thresholds (added 2026-12-08, `filter.engagement-thresholds`, `feed.engagement-filters`, part of `reels.engagement-filters`): "Hide posts with more likes than" (no limit, 10,000, 100,000 or 1,000,000) and "Hide posts with fewer likes than" (no limit, 10, 100 or 1,000).
  - The count is read from the "1,234 likes" line, else from the number beside the like icon. Formats like "1.234", "12,5 K" and "1.2M" are understood.
  - A post whose count Instagram does not show (hidden likes, "Liked by x and others") is never folded.
  - The fold note says why ("more than 1,000,000 likes"), with Show post.
  - Fixture-tested in `tests/content-filters.test.ts`. Smoke-tested in Chrome and Firefox: setting the ceiling in the dashboard folded a 2.4M-like post live, and "No limit" brought it back.
- Merges `filter.hidden-words` and `filter.hidden-accounts` (posts and reels), each its own option. `filter.reels` and `filter.stories` (content filters for those surfaces) are partly covered: reels yes, stories no.
- Sources: audit summary v1.6.0 "Hidden words", "Hidden accounts", "Content filter for reels", "Content filter for stories"; PRD Content filtering.
- Feasibility: browser equivalent
- Behavior:
  - **Lists:** the dashboard card holds two lists for the settings profile being edited, each entered one per line and saved with "Save lists":
    - hidden words and phrases;
    - hidden accounts, with or without `@`.
  - **Storage:** lists are kept under `list:<profileId>:<name>`. Entries are lower-cased and trimmed, duplicates dropped, at most 200 per list and 60 characters each, and usernames are validated. Lists are deleted with their profile and included in backups.
  - **Matching:**
    - Words match as whole words in any script, ignoring case and `#`. Entries in Chinese or Japanese match anywhere, because those scripts have no word spacing.
    - Accounts match the post's author (its first profile link).
    - Text is what the post shows, without TheGram's own nodes.
  - **Folding:** a matching post's content is hidden with `data-thegram-folded` and its videos paused. A one-line note says why ("Post hidden by your filters ("spoiler")" or "Post from @x hidden by your filters") and offers "Show post", which reveals it until the lists change. With "Also in Reels", reels in the Reels viewer are folded the same way.
  - **Stories** ("Also in stories", on, requires the accounts list; added 2026-12-08):
    - Hidden accounts' items in the stories tray are hidden. The owner comes from an item's `/stories/<name>/` link or its "Story by <name>" label.
    - Opening such a story at `/stories/<name>/…` covers the window with a note ("Story from @name hidden by your filters") and pauses the video, keeping it paused while covered.
    - "Show story" reveals that story; "Skip" presses the viewer's own Next control, or goes back if there is none.
  - **Updates:** list edits and switching settings profiles apply live in open tabs. Recycled post nodes are decided again.
  - Turning it off or pausing unfolds everything.
- Options: `contentFilters.enabled`, `contentFilters.words`, `contentFilters.accounts`, `contentFilters.inReels`, `contentFilters.inStories` (all on; nothing happens until a list has entries)
- Implementation: implemented (`src/features/content-filters/`, `src/core/settings/lists.ts`, dashboard `src/entrypoints/options/lists.ts`)
- Verification:
  - Fixture-tested: `tests/content-filters.test.ts`, plus list round trips in `tests/backup.test.ts`.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: saving `@someone` in the dashboard folded that account's synthetic posts live, and clearing the list unfolded them.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: add a word that appears in a feed caption and an account you follow. Confirm both posts fold with the right note, that "Show post" reveals one, and that removing the word brings it back without a reload. Repeat in Reels.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#hidden-words-and-accounts).

### dm.templates: Message templates

- Source: Inssist "DM templates" (comparison reference; see "Other references"). PRD Messages "Local conversation organization".
- Feasibility: browser equivalent
- Behavior:
  - On `/direct/` pages a 40px "Message templates" button sits just before the message box. The box is an editable textbox, preferring one labelled "Message…". Alt+T inside the box opens the same menu.
  - The menu lists the templates of the active settings profile. Choosing one inserts it at the caret with the browser's `insertText` command, so Instagram's editor treats it as typing; nothing is sent. "Save this message as a template" adds the box's current text; it is disabled when the box is empty, the text is already saved, or the list is full.
  - Templates keep their case and commas: at most 50, each up to 500 characters on one line. They are edited in the dashboard card (one per line), stored under `list:<profileId>:dmTemplates`, deleted with their profile and included in backups.
  - Turning it off removes the button and menu.
- Options: `dmTemplates.enabled` (on)
- Implementation: implemented (`src/features/dm-templates/`, `COMPOSER` in `src/instagram/selectors.ts`, `dmTemplates` in `src/core/settings/lists.ts`, dashboard editor in `src/entrypoints/options/lists.ts`)
- Verification:
  - Fixture-tested: `tests/dm-templates.test.ts`.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: in a synthetic conversation, the button saved typed text as a template, which then appeared in the dashboard.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: in a chat, insert a template and confirm it appears in the box as typed text, that Send then sends it, and that nothing was sent before. Save a typed message as a template and find it in the dashboard. Confirm the button sits neatly beside the message box.
- Known limitations: Instagram Web's editor is a rich-text component. If it ignores `insertText`, TheGram appends a text node and an input event, which the editor may not register. Templates are one line each.

### nav.instagram-menu: TheGram in Instagram's menu

- Source: TheGram's own requirement (PROGRESS.md, 2026-12-07: every setting reachable inside Instagram). It is the web counterpart of RyukGram's settings entry inside the app (README "settings page inside Instagram") and of `nav.hold-tab-shortcut`.
- Feasibility: direct support
- Behavior:
  - When Instagram's More menu renders, an "TheGram settings" entry (ghost icon, the menu's own text color and font) is added right after the Settings item.
  - **Finding the menu:** the smallest container, within six levels of a link to `/accounts/edit/`, that also holds a link to Your activity or Saved. Containers that are page content (`body`, `main`, `article`, `header`) are never the menu, so the profile's "Edit profile" link is ignored.
  - Choosing the entry asks the background to open the dashboard (`runtime.openOptionsPage`). The background accepts the request only from Instagram tabs, and the click never reaches Instagram.
  - Turning it off removes the entry.
- Options: `instagramMenu.enabled` (on)
- Implementation: implemented (`src/features/instagram-menu/`, `MORE_MENU` in `src/instagram/selectors.ts`, `OPEN_DASHBOARD` in `src/core/messages.ts`)
- Verification:
  - Fixture-tested: `tests/instagram-menu.test.ts`.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: "TheGram settings" appeared in an inserted More menu. Opening the dashboard from it is fixture-tested only.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: open More in Instagram's sidebar and confirm the entry sits under Settings and looks like a neighbor. Confirm that choosing it opens the dashboard in a new tab, and that the profile page's "Edit profile" button gets no entry.

### theme.fonts: Instagram font

- Source: v1.4.0 to v1.6.0 "custom fonts for post and reel text" (`theme.fonts`); PRD Stories "Custom story appearance" (appearance in general).
- Feasibility: partial support. The browser can use fonts installed on the computer; importing font files (and emoji fonts) is not offered.
- Behavior:
  - With the feature on, Instagram's text uses the chosen stack: System font (default), Serif, Rounded, Wide and readable (Verdana first, for legibility), or Monospace. Where a font is missing, the next one in the stack is used.
  - One `data-thegram-font` attribute on `<html>` and one stylesheet. Text elements in the page body get the family; SVG icons are untouched. Off restores Instagram's fonts exactly.
- Options: `instagramFont.enabled` (off), `instagramFont.family` (System font)
- Implementation: implemented (`src/features/instagram-font/`)
- Verification:
  - Fixture-tested: `tests/instagram-font.test.ts` (off by default, attribute and stylesheet, no rule on SVG, change of choice, off and kill switch, catalog choices matching the stacks).
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: "Monospace" changed a post author's computed font to the monospace stack, and off restored the original.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: with each font on the feed, a profile and Messages, confirm that text stays readable, nothing overlaps, and icons are unchanged.

### theme.accent: Accent color

- Source: v1.6.0 "theme colors for the app, tabs and profiles" (`theme.colors`); v1.3.0 to v1.6.0 custom icons (`theme.icons`, tint only); PRD Appearance.
- Feasibility: partial support. Instagram Web names its button, link and badge colors in CSS variables, which a stylesheet can set; tab bar opacity, keyboard colors and icon replacement are not offered.
- Behavior:
  - With the feature on, one `data-thegram-accent` attribute on `<html>` selects one of seven colors (Violet by default). The stylesheet sets `--ig-primary-button`, its hover, `--ig-link`, `--ig-colors-button-primary-background` and `--ig-badge`, also inside Instagram's dark-mode scopes. Variables the page does not define do nothing.
  - "Tint the sidebar icons" marks the navigation bar from `findNavigation()` and draws its icons in the color; a replaced or late sidebar is marked when it appears.
  - Off and the kill switch remove both attributes, restoring Instagram's colors.
- Options: `accentColor.enabled` (off), `accentColor.color` (Violet), `accentColor.icons` (off)
- Implementation: implemented 2026-12-09 (`src/features/accent-color/`, variables in `ACCENT_VARIABLES` in `src/instagram/selectors.ts`); a live preview in the dashboard.
- Verification:
  - Fixture-tested: `tests/cheap-extensions.test.ts` ("Accent color": rules per color and dark scopes, off by default, attribute, every color in the stylesheet, off and kill switch, late sidebar, icons option off, scopes released); `tests/live-previews.test.ts` (preview).
  - Live Chrome: pending. Live Firefox: pending. The variable names are modeled on the `--ig-*` names the OLED theme relies on and are not captured.
- Remaining manual checks: with each color, confirm that the Follow button, links and the notification badge change, that text on the buttons stays readable, and that off restores Instagram's blue.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): the attribute is set live, `--ig-primary-button` computes to violet, the dashboard preview follows, off restores.

### theme.live-previews: Live previews in the dashboard

- Source: v1.6.0 "live previews for story and chat buttons"; PRD Interface ("live previews").
- Feasibility: browser equivalent. The dashboard draws samples of what a choice changes, before Instagram is opened.
- Behavior: Copy clean link (try a link), Accent color (sample button, link and icon), Instagram font (sample caption), Exact dates (a sample age and its date) and Chat backgrounds (two sample bubbles) follow the profile's values as they change, and say plainly when the feature is off. Previews never touch Instagram.
- Implementation: implemented 2026-12-09 (`src/entrypoints/options/previews.ts`, wired through `PREVIEWS` in `main.ts`).
- Verification: fixture-tested (`tests/live-previews.test.ts`). The UI audit has not yet covered the new previews (P2).
- Remaining manual checks: none on Instagram; look at the previews in the dashboard in both browsers.

### dm.chat-tools: Chat tools

- Source: v1.3.0 to v1.5.0 hidden chats (`privacy.hidden-chats`, `share.hide-hidden-chats`), v1.3.0 share-sheet pins (`share.pin-recipients`), v1.4.0 hide reels in chats (`dm.hide-reels-in-chats`), v0 hide the Notes tray (`notes.hide-tray`); PRD Messages.
- Feasibility: browser equivalent. Hiding and ordering what this browser shows is possible; hiding a chat in the account itself is not.
- Behavior:
  - Hidden chats: a "Hide this chat" button in each chat (aria-pressed, "Show this chat in the inbox" once hidden) stores the thread id and the other person's username per Instagram account (`accountDataKey(account, 'hiddenChats')`, up to 200). Inbox rows linking to a hidden thread get `data-thegram-hidden-chat`; a line at the top of the list says how many are hidden, with Show for the visit. In the Share dialog, rows showing a hidden person's username are hidden too.
  - Pinned people: rows of the Share dialog whose username is on the profile's "Pinned people" list (dashboard, up to 20) get `data-thegram-pin` and a negative CSS order in list order.
  - Fold reels: in a chat, each link to a reel is hidden and preceded by "Reel folded by TheGram" with Show.
  - Notes row: in Messages, the element holding "Your note" (up to five levels, never one that holds inbox rows) is hidden.
  - Off and the kill switch remove every attribute, note and button.
- Options: `chatTools.enabled` (on), `chatTools.hiddenChats` (on), `chatTools.pinned` (on), `chatTools.foldReels` (off), `chatTools.hideNotes` (off); list `pinnedRecipients` per settings profile, in backups.
- Implementation: implemented 2026-12-09 (`src/features/chat-tools/`, selectors in `CHAT_TOOLS`, address helpers in `src/instagram/direct.ts`).
- Verification: fixture-tested (`tests/larger-features.test.ts`, "Chat tools": validation, Share dialog recognition, hide and show from the chat, inbox note and reveal, Share list hiding and pinning, per-account isolation, nothing without an account, folding and Show, Notes row in Messages only, off and kill switch, scopes released). Live Chrome and Firefox: pending.
- Remaining manual checks: on instagram.com, hide a chat and confirm it leaves the inbox and the Share list and comes back with Show; pin someone and open Share on a post (the list must reorder, which needs a flex container); fold a shared reel; hide the Notes row.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): "Hide this chat" by keyboard stores the chat for the account and hides its inbox row with the note; forgetting it shows the row.
- Review fixes 2026-12-09: the chat's other person skips the inbox column, Notes and your own account; Share rows match any username-like text, so a lower-case name above the username no longer misleads. Regression tests in `tests/larger-features.test.ts` and `tests/ghost-extras.test.ts`.
- Browser smoke-tested 2026-12-09 (headless Chrome 156.0.8078.48 and Firefox 161.0.1, synthetic pages): a pinned person's row is drawn first in a flex Share list; a shared reel folds and Show brings it back; the Notes row hides while inbox rows stay.
- **Live, Chrome, 2026-12-09** (signed-in account, TheGram build of that day): live inbox rows are `div[role=button]` without links, so rows are now matched by title (the open chat's h2 equals the row's first text). Hide this chat sat in the chat bar beside the header's info button, hid the chat's inbox row with the "1 chat hidden" line, and Show restored it. The Notes tray is found as the block before the "Messages" heading (fixture of the live structure, `tests/live-messages.test.ts`); hiding it live was not tried. Pinned people and folded reels: not tried live.
- **Live, Chrome, 2026-12-10:** the Share dialog is a `[role=dialog]` labelled and headed "Share"; its 20 rows are `div[role=button]` with a picture and a single text, the display name, inside a flex container. No row carries a username, link or named picture (two showed a name written like a username). **Fixed:** the Share list now also leaves out a hidden chat by its title (`rowTitle`, test "Share list names"). **Fixed, then:** pinned people now also match by the name learned when the pinned person's chat is opened (`pinnedNamesKey`, per account, pinned usernames only; tests in `tests/live-messages.test.ts`). Clean feed's hiding of "Share to Threads" in the same dialog worked.
- **Live, Chrome, 2026-12-11:** pinned people **pass**: with `xorbyin` pinned and their chat opened once, the Share dialog drew that row first (`data-thegram-pin=0`, CSS order) ahead of the others; the pin was removed afterwards. A pinned person missing from Instagram's 20 suggestions cannot be moved up (as documented). Hidden chats **pass** the same day: hiding from the chat bar removed the inbox row (with the "1 chat hidden" line), the Share list left the chat out, and Show restored it.

### profile.list-filter: Find in lists

- Source: v1.3.0 and v1.3.2 "filter, sort and search follower lists" (`profile.follower-lists`), v1.3.2 and v1.3.3 story viewer tools (`stories.viewers-tools`, search part); PRD Profiles.
- Feasibility: partial support. Instagram loads these lists page by page as you scroll, so only loaded rows can be searched; sorting would mean moving Instagram's nodes and is not offered.
- Behavior: a dialog showing at least three distinct profile links gets a search box ("Find in this list (TheGram)") above its rows. Rows whose text (username and name, accents ignored) does not contain the query get `data-thegram-filtered`; rows loaded later are checked as they arrive; a status says "Showing 3 of 24 loaded". Keys typed in the box never reach Instagram; Escape clears the box first, then closes the dialog as usual.
- Options: `listFilter.enabled` (on)
- Implementation: implemented 2026-12-09 (`src/features/list-filter/`, `ACCOUNT_LIST` selectors).
- Verification: fixture-tested (`tests/larger-features.test.ts`, "Find in lists"). Live: pending.
- Remaining manual checks: open Followers, Following, a post's likes and your story's viewers; type part of a name; scroll to load more.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): the named box appears over an account dialog, typed keys narrow the rows, Escape clears.

### profile.follow-requests: Follow requests log

- Source: v1.3.2 follow requests log (`profile.follow-requests-log`), v1.5.0 declined warning (`profile.declined-warning`); PRD Profiles.
- Feasibility: browser equivalent. The web shows "Requested" on a pending request's button, which is all this needs; Instagram never says whether a request was declined, withdrawn or expired.
- Behavior: a click on Follow (or Follow Back) whose button reads "Requested" 1.5 s later logs that account as pending, for the confirmed Instagram account (`accountDataKey(account, 'followRequests')`, up to 300). Opening that profile later settles it: "Following" marks it accepted, "Follow" marks it no longer pending and, with the warning on, shows a note with the request's date and Forget. Your history lists the requests.
- Options: `followRequests.enabled` (off), `followRequests.warning` (on)
- Implementation: implemented 2026-12-09 (`src/features/follow-requests/`, `FOLLOW_STATE` selectors, list in `src/entrypoints/options/history.ts`).
- Verification: fixture-tested (`tests/larger-features.test.ts`, "Follow requests log"). Live: pending; the "Requested" label is modeled.
- Remaining manual checks: follow a private test account, confirm the log entry; decline from the other account and reopen the profile to see the note.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): Follow turning into Requested is stored as pending and listed in Your history. The "Message beside Follow" misreading found in P2 is fixed (only "Following" means accepted) with a regression test.

### notif.history: Notification history

- Source: v1.4.5 searchable notification history (`notif.history`); PRD Advanced "Notification history".
- Feasibility: browser equivalent. Notifications are read from Instagram's own panel while it is open; nothing is requested.
- Behavior: while a panel headed "Notifications" is on screen (never the sidebar entry), each row around one account's profile link is kept as text without its age, with when it was first seen, per account (`accountDataKey(account, 'notificationHistory')`, up to 500), written at most once a second. The dashboard's Your history lists them with a search box (every word must appear, accents ignored) and Clear.
- Options: `notificationHistory.enabled` (off)
- Implementation: implemented 2026-12-09 (`src/features/notification-history/`, `NOTIFICATIONS` selectors).
- Verification: fixture-tested (`tests/archive-and-notifications.test.ts`, including a fixture built from the live row shape). Live Chrome 2026-12-11: **failed, fixed, then passed.** Instagram's rows hold one `<abbr>` age and several profile links (every name of a grouped notification, people mentioned in a comment), so "one account per row" split them into fragments. Rows are now the largest element around one age; icon titles ("Verified") are left out. After the fix, 21 new entries were whole notifications. Firefox: pending. Entries stored by the earlier build stay until Clear.
- Remaining manual checks: Firefox; scrolling far down the panel.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): a notifications panel is stored for the account and listed in Your history.
- Review fix 2026-12-09: a row's text leaves out its buttons and age, so a notification is kept once when Follow becomes Following. Regression test in `tests/archive-and-notifications.test.ts`.

### adv.keyboard-shortcuts: Keyboard shortcuts

- Source: PRD Advanced "Keyboard shortcuts".
- Feasibility: direct support. Manifest `commands` work in Chrome and Firefox, and the browser lets people change the keys.
- Behavior: Alt+Shift+P pauses or resumes TheGram (the kill switch); Alt+Shift+G turns Ghost mode on or off for the settings profile of the account seen last; "Open TheGram settings" has no default key. In the page, Video controls adds K, M, J and L for the video being watched (`reels.video-controls`), Message templates Alt+T.
- Implementation: implemented 2026-12-09 (`src/core/commands.ts`, `src/core/shortcuts.ts`, background `commands.onCommand`).
- Verification: fixture-tested (`tests/larger-features.test.ts`, "Keyboard shortcuts"); both built manifests carry the three commands. Live Chrome 2026-12-11: the owner's Chrome had left Alt+Shift+P unassigned (Alt+Shift+G was assigned), so the pause shortcut did nothing. Suggested keys are only suggestions; the dashboard's Quick access now has a Keyboard shortcuts card that shows the key the browser actually set, "Not set" for refused ones, and opens the browser's shortcut settings (`src/entrypoints/options/shortcuts.ts`, test in `tests/welcome.test.ts`).
- Remaining manual checks: press each shortcut in Chrome and Firefox; check chrome://extensions/shortcuts and Firefox's Manage Extension Shortcuts list them.

### adv.diagnostics: Troubleshooting report

- Source: v1.3.2, v1.4.5 and v1.5.1 "File logging, crash logging, logs from other accounts" (`adv.logs`); CLAUDE.md "keep secrets and message content out of diagnostic logs".
- Feasibility: browser equivalent. Nothing is written to disk on its own. On request, the dashboard collects what each open Instagram tab already keeps in memory.
- Behavior:
  - Dashboard → Troubleshooting → "Create a diagnostic report" asks every open Instagram tab. A tab that does not answer within 2 s is counted as silent.
  - The report shows a plain-text report holding:
    - TheGram's version and the browser's name and major version (never the rest of the user agent, which names the system);
    - for each tab, the kind of page ("home", "profile", …, never the address) and whether an account is confirmed (never which one);
    - the features running, failed (with the error's name and message) or unsupported (with the reason), and up to 40 recent warnings and failures with relative times.
  - "Copy report" and "Save as file" (a `.txt` file). TheGram sends it nowhere.
  - Entries come from `src/core/diagnostics.ts`, which never receives page content, message text, URLs with user data, tokens or clipboard text.
- Implementation: implemented (`src/core/diagnostics-report.ts`, `DIAGNOSTICS_REQUEST` in `src/core/messages.ts`, `ContentRuntime.diagnosticsReport`, `FeatureHost.statuses`, `src/entrypoints/options/diagnostics.ts`)
- Verification:
  - Fixture-tested: `tests/diagnostics-report.test.ts` (browser naming, page kinds, formatting of running, failed and unsupported features and warnings, the no-tab message, and a real content runtime's report holding no account name or address).
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: the report read the synthetic Instagram tab ("Tab 1: home page, account confirmed", the running features) and contained neither the account name nor an Instagram address.
  - Live Chrome: pending. Live Firefox: pending.
- Addition 2026-12-09 (for PLANS.md P5): "Page structure (counts of matching elements only)" in each tab's section: how many elements match each selector and English label in `src/instagram/selectors.ts` (posts, icons, navigation entries, tray items, labels such as Sponsored or Requested, theme and accent variables, whether the sidebar list is flex). Numbers only, computed when the report is read (`src/instagram/selector-health.ts`). Fixture-tested (`tests/diagnostics-report.test.ts`: counts on a fixture page, no names, addresses or post codes in the text); the smoke's troubleshooting step still passes in both browsers.

### privacy.app-lock: App lock

- Source: v1.3.0 "App-wide passcode lock", v1.6.0 (locks on the stories archive, notifications and follow requests); PRD Privacy "App locking".
- Feasibility: browser equivalent. One lock covers every Instagram tab in this browser and TheGram's popup, dashboard and Gallery. Per-surface locks are not offered, because on the web the whole tab is the surface.
- Behavior:
  - **Turning it on:** in the dashboard's App lock section, enter a passcode twice (at least 4 characters) and choose when it locks again: after 5, 15 (default), 60 or 240 minutes, or only on browser start and Lock now. The browser stays unlocked until then.
  - **When it applies:**
    - On every Instagram tab, a separate content script at `document_start` hides the body (`visibility: hidden`, so nothing can be seen, clicked or focused) and pauses media. A cover in a closed shadow root holds the passcode form: TheGram's own page `unlock.html`, framed on the cover (2026-12-10, owner's request). Without the frame (no extension URL), the cover says to unlock from the toolbar button.
    - On TheGram's pages, the content is hidden and inert and an unlock form takes its place.
    - The Gallery also forgets the keys of its unlocked collections.
  - **Unlocking:** on the Instagram lock screen itself, or in the popup, dashboard or Gallery. The passcode is always typed into an TheGram page: on Instagram that page is a cross-origin frame inside a closed shadow root, so Instagram's scripts can read neither its keystrokes nor its content. A wrong passcode is refused.
  - **Locking:** on every browser start (`runtime.onStartup` in the background), from "Lock now" in the dashboard or "Lock Instagram now" in the popup, and when the chosen time since unlocking has passed. That last check is a timer in each page, so no `alarms` or `idle` permission is needed.
  - **Storage:** no passcode is stored, only a PBKDF2-SHA-256 salt (310,000 iterations) and a sealed check value it opens (the Gallery's crypto), plus the unlock time.
  - **Changing it:** change the passcode (with the current one) or turn the lock off (with the passcode). Every page follows the change live.
  - **No flash, no trap:** Instagram tabs stay hidden, without the cover, until the first storage read says whether a lock is set. If that read never answers, the page is shown after 1.5 s, so a broken lock cannot make Instagram unusable.
  - It works independently of the feature host and the global kill switch. While locked, the popup and dashboard cannot pause TheGram, because they are locked too.
- Options: none in the settings store; `appLock` and `appLockState` in `storage.local`.
- Implementation: implemented (`src/core/app-lock.ts`, `src/features/app-lock-page.ts`, `src/entrypoints/lock.content.ts`, `src/entrypoints/unlock/` (the framed form, web-accessible on www.instagram.com only), `src/ui/lock-gate.ts`, `src/entrypoints/options/app-lock.ts`; the background locks on startup)
- Verification:
  - Fixture-tested: `tests/app-lock.test.ts` (10): the lock rules, including auto-lock and a clock set back; settings validation; no passcode stored; turning on, Lock now, unlock and turn off with the right passcode only; watchers notified at once, on change and when time runs out; the Instagram page held without a cover; the closed cover, paused media and full restoration; the extension-page gate hidden until known, the wrong passcode refused, the right one opening it, and relocking; the dashboard section from on to off, including a passcode change taking effect.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161:
    - turned on in the dashboard;
    - the popup's "Lock Instagram now" covered the Instagram tab (body hidden), the dashboard, and a freshly loaded Instagram page;
    - the popup showed only the unlock form, refused a wrong passcode, and the right one revealed Instagram;
    - turned off with the passcode.
  - UI audit: the locked popup, 0 issues in both browsers, plus a screenshot of the Instagram cover.
  - 2026-12-10, unlock on the page: `tests/app-lock.test.ts` (+2: the cover frames the given unlock page with a name and holds no input of its own; without a URL it keeps the toolbar text). Smoke, Chrome 156: after Lock now, Instagram's scripts see a closed host with no frame or password input; in the framed form a wrong passcode keeps the page locked and the right one unlocks it. Firefox 161: not verifiable in the harness (WebDriver BiDi does not list moz-extension frames inside a web page); the UI audit screenshot shows the framed form rendered in both browsers.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks:
  - With the lock on, quit and restart the browser, and confirm that Instagram opens locked (`onStartup` is not covered by the smoke test, whose restart runs with the lock off).
  - Confirm that the tab's title still shows Instagram's page title (it is not hidden).
  - Unlock from the form on the Instagram lock screen, in Chrome and in Firefox (Firefox's form cannot be driven by the smoke harness); check that the caret lands in the passcode box and that a wrong passcode shows the message without being cut off.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#app-lock).

### gallery.local: Gallery

- Merges `gallery.local`, `gallery.import`, `gallery.multi-select`, `gallery.locked-folders` and `gallery.audio-categories`. It answers PRD Media "Local media gallery", "Searchable media collections", "Protected folders", "Media import and export", "Local media organization", and Privacy "Encrypted local storage" for protected collections.
- Sources: v1.3.0 "On-device gallery", v1.3.3 "Import your own files", v1.5.0 "Multi-select", "Audio categories", v1.6.0 "Passcode-locked folders"; PRD Media and Privacy.
- Feasibility: browser equivalent. The gallery is an extension page (`gallery.html`), opened from the popup ("Open gallery") or the dashboard's navigation.
- Behavior:
  - **Per account:** the gallery shown belongs to the chosen Instagram account (only accounts seen in this browser can be chosen). Changing account locks every protected collection. Forget account in the dashboard deletes that account's gallery too.
  - **Adding:** use "Add files", drop files on the page, or choose "Save to Gallery" from a post or Reel. The Gallery accepts photos, videos and audio, up to 500 MB each and 5,000 items per account.
  - **Organizing:** collections (create, rename, delete with their items), "Everything" and "Not in a collection", tags per item (spaces or commas, `#` optional), and search by name and tag that ignores case and accents and matches every word.
  - **Viewing:** a click opens the viewer: photos with zoom, and videos and audio with the browser's controls, with the same keyboard and focus behavior as on Instagram.
  - **Selecting:** checkboxes, Select all, then Move to, Export as ZIP, or Delete (confirmed). Export without a selection exports the whole view.
  - **Export:** one ZIP file with the original files and unique, safe names. It uses stored entries, CRC-32, UTF-8 names and no ZIP64, so the limit is about 4 GB per export. Files from protected collections are decrypted into the ZIP, and the page says so.
  - **Protected collections:** created with a passcode of at least 6 characters, entered twice, with a warning that it cannot be recovered.
    - Each file and its name, type and tags are encrypted with AES-256-GCM, using a fresh IV per value. The key is derived with PBKDF2-SHA-256 (310,000 iterations, 16-byte salt per collection) and cannot be exported.
    - A sealed check value tells a right passcode from a wrong one ("That passcode is not right").
    - While locked, the collection shows only its item count. Its items are left out of Everything, with a note saying how many are hidden, and they cannot be read, exported, moved or added to.
    - Moving items in or out encrypts or decrypts them.
    - The key lives only in this page's memory: Lock, closing the page, changing account, or five minutes with the page hidden locks the collection again.
  - **Crop and rotate photos** (added 2026-12-08, `gallery.free-crop`): "Crop or rotate" under a photo opens an editor dialog.
    - The aspect can be Free (width and height sliders), Square, Portrait 4:5 or Wide 16:9 (a size slider). The frame moves by dragging or with the arrow keys (Shift for larger steps) and resizes with + and -. Rotate left and right turn the photo a quarter turn; Reset undoes everything.
    - "Save a copy" stores the result at full resolution beside the original, in the same collection. A copy in a protected collection is encrypted. The copy is saved as JPEG, PNG or WebP like its original, or PNG for other types, and named "name (edited)".
    - Escape or Cancel closes the editor without saving and returns focus to the button.
  - The Gallery page works offline. Saving from Instagram retrieves the media you select from its CDN.
- Options: none; the page is always available.
- Implementation: implemented (`src/core/gallery/` with `store.ts`, `crypto.ts`, `zip.ts`; `src/entrypoints/gallery/`; `IndexedDbBackend` in the extension's own origin; Forget account in `src/entrypoints/options/profiles.ts`)
- Verification:
  - Fixture-tested: `tests/gallery-store.test.ts` (13): the crypto round trip, wrong key, tampering, fresh IVs and the check; the ZIP format with the standard CRC-32, headers, central directory and safe unique names; import types and limits; per-account isolation and forgetting; protected storage holding no readable name or bytes; locked behavior; unlock; moving in and out with encryption and decryption; tags and search; export skipping locked items; deleting collections and items. Also `tests/gallery-text.test.ts`.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161, in each browser's real IndexedDB:
    - a PNG, a WAV and a text file from disk were added, and the text file was refused by name;
    - a protected collection was created and the photo moved into it;
    - after closing and reopening the gallery, Everything showed only the WAV and the collection showed its lock panel;
    - a wrong passcode was refused, and the right one showed the photo again.
    - Firefox's harness cannot set files on extension pages, so there the same files went through a `DataTransfer` to the same input. The native file picker was used in Chrome only.
  - UI audit: the Gallery page with five photos, wide and narrow, 0 issues in Chrome and Firefox after enlarging the select checkboxes to 24px.
  - Editor: geometry fixture-tested in `tests/gallery-crop.test.ts` (rotation sizes, aspect fitting, clamping, moving, scaling, naming and output type). Smoke-tested in both browsers on a real canvas: a 640×480 photo cropped to Square saved a 480×480 copy, rotated right a 480×640 copy, and the original stayed. The UI audit of the open editor found 0 issues after the sliders were made 24px tall. The same run gave the Gallery page the dashboard's scroll padding, because the sticky bar covered "Add files" on Shift+Tab.
  - Live Chrome: pending. Live Firefox: pending (nothing in it depends on Instagram).
- Remaining manual checks:
  - Add a large video (over 100 MB) and confirm that it plays and exports.
  - Create a protected collection, close the browser, reopen it, and confirm the collection is locked and opens with the passcode.
  - Open the exported ZIP in the operating system's archive tool.
  - In Firefox, add files with the real file picker.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#gallery).

### media.viewer-zoom: Full-size photos

- Source: v1.2.0 "Media viewer with zoom" (`media.viewer-zoom`); PRD media.
- Feasibility: browser equivalent. On the web, the button replaces the app's gesture.
- Behavior:
  - With the feature on, each post with a photo gets a "View photo full size" button in its action row. It sits after Share and after TheGram's Copy clean link and Download buttons when they are present.
  - A click opens the photo on screen in the image viewer (see `profile.tools`, "View profile picture"), with zoom, panning and the same keyboard support, and returns focus to the button on close.
  - **Which photo:** a post's photos are its `img[srcset]` elements whose largest size is at least 480 px wide, so avatars (up to about 320 px) are skipped. In a carousel, the slide whose centre is inside the post is the one in view. If that slide is a video, nothing opens and the button's tooltip says that only photos open.
  - **Which size:** the largest candidate in the `srcset`. No request is made, and the address must pass the CDN allow-list used for downloads.
- Options: `photoViewer.enabled` (off, because it adds a button to every post)
- Implementation: implemented (`src/features/photo-viewer/`, `src/ui/image-viewer.ts`)
- Verification:
  - Fixture-tested: `tests/photo-viewer.test.ts`: off by default, placement after Share, no button without a photo, the largest size with no request, focus returned, the carousel slide in view (with layout mocked), the video slide message, avatars and non-CDN addresses ignored, and cleanup on off and kill switch.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: on a post with a CDN-style srcset, the button opened the 1080 px version (served by the harness) titled "Photo by someone", and switching off removed the buttons.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: on a photo post and on a carousel moved to its third slide, confirm that the button opens the photo on screen at full size. Confirm that the button fits in the action row next to Share without wrapping.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#full-size-photos).

### profile.notes: Private profile notes

- Sources: PRD Profiles and analytics "Profile notes"; v1.4.5 "private history with notes" (the notes part of `profile.visit-history`); v1.6.0 "Watchlist notes" (`watchlist.notes`, text only).
- Feasibility: browser equivalent
- Behavior:
  - **Writing:** only in the dashboard (Your history, then Profile notes): a profile name and up to 1,000 characters, edited or deleted later. Each Instagram account has its own notes, up to 1,000.
  - **Reaching the editor:** a profile's Profile tools menu offers "Add a private note" or "Edit your note", which opens the dashboard at `#notes:<name>` with that note open or started.
  - **Why not on Instagram's page:** keys typed into instagram.com can be read by the page's scripts.
  - **Showing:** with "My notes on profiles" on (default), a profile with a note shows "Your note: …" under the username. It sits in a closed shadow root, which Instagram's scripts cannot reach, and `document.body.innerText` does not include it. It follows edits and deletion live.
  - Forgetting the account deletes its notes.
- Options: `profileTools.notes` (on)
- Implementation: implemented (`src/features/profile-tools/notes.ts`, the note and menu item in `src/features/profile-tools/index.ts`, `src/entrypoints/options/notes.ts`, `dashboardHash` in `src/core/messages.ts`)
- Verification:
  - Fixture-tested: `tests/profile-notes.test.ts` (save, replace and delete; own account and invalid names refused; length and count bounds; per-account isolation and forgetting; safe dashboard addresses; the dashboard card adding, editing and deleting; opening at `#notes:<name>`; the closed shadow root following edits and deletion; the menu item's message; nothing shown when off, without an account, or after stopping).
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: a note written in the dashboard appeared on the synthetic profile in a closed shadow root that the page's text did not include, the menu offered "Edit your note", and deleting removed it.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: on a real profile, confirm that the note sits under the username without pushing the Follow button out of view.

### watchlist.alerts: Watchlist

- Merges `watchlist.alerts` (name, bio, links and pronouns; "contact" as far as the web shows it in links), and adds privacy and picture changes. `watchlist.hd-save` and `watchlist.notes` are separate rows, not done.
- Sources: v1.4.5 "Watchlist alerts", v1.5.0 (pronouns, contact); PRD Profiles and analytics "User-controlled watchlists with conservative request pacing".
- Feasibility: browser equivalent. The app gets notified; the web extension finds changes while Instagram is open in this browser and tells you there and in the dashboard.
- Behavior:
  - **The list** is kept per Instagram account under `acct:<account>:watchlist`, up to 50 profiles with up to 20 changes each. Add a profile with the eye button beside a username on Instagram, or in the dashboard by username or profile link. Your own account cannot be added.
  - **What is compared:** name, bio, links (the external URL and bio links), pronouns, public or private, and the profile picture. The picture is compared by its file name, because the signed CDN address changes on every answer. A value Instagram does not send is never reported as a change. The first check only records what it sees. A profile that can no longer be found is reported once, and again when it can be found.
  - **Requests:** one `web_profile_info` per check, through the shared client with its cache and 429 pause.
    - Adding a profile checks it once.
    - Visiting a watched profile checks it, at most once an hour.
    - "Check once a day" (on): 30 seconds after Instagram opens in a visible tab, profiles not checked for a day are checked, up to 10, one at a time, 20–30 seconds apart. The round stops at the first "slow down" answer and gives the remaining profiles back at once.
    - A tab claims a profile before reading it, so two tabs never read the same one. Nothing is written when nothing is due.
  - **Telling you:** "Tell me about changes" (on) shows a notice in Instagram's bottom-right corner while changes are unseen, with the newest change in words. "Show changes" opens the dashboard at the Watchlist card; "Mark as seen" marks every change seen.
  - **Dashboard:** "Your history" has a Watchlist card for the chosen account. It lists each profile with when it was last checked and its last five changes, marks unseen changes as "New", and offers Mark all as seen, Remove, and an Add field that explains refusals.
- Options: `watchlist.enabled` (off), `watchlist.button` (on), `watchlist.notice` (on), `watchlist.daily` (on)
- Implementation: implemented (`src/features/watchlist/`, `src/entrypoints/options/watchlist.ts`; `links`, `pronouns`, `isPrivate` and `pictureId` added to `parseProfileInfo`; `OPEN_DASHBOARD` may name the `watchlist` section)
- Verification:
  - Fixture-tested: `tests/watchlist.test.ts` (20 tests): usernames and links; add, duplicate, own account and limit; diffing each field and ignoring missing values; first check silent; missing and found; change bound; claims, including no write when nothing is due; seen marking; per-account isolation; forgetting the account; parsing; section allow-list; button placement, naming, toggling and the first check without waiting for the storage notification; hourly visit check; notice text, Show changes and Mark as seen; notice option; daily round pacing; immediate stop and release on 429; daily option off; cleanup on off and kill switch; the dashboard card.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: the eye button watched the synthetic profile with exactly one lookup, the dashboard listed it, and switching off removed the button. The step first failed in both browsers: the first check waited for the in-memory list, which real browsers update only after the storage notification. Now fixed, and the unit test reproduces the delay.
  - UI audit: the Watchlist card with a long unseen change, 0 issues in Chrome and Firefox after two fixes. The input was stretched by a later rule, and the profile links were 20px targets, now 24px; the second fix also applies to the visits and downloads lists.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks:
  - With a second account, watch it, change its bio and picture, and reopen Instagram after an hour or visit the profile. The notice should name the change.
  - Confirm that `web_profile_info` still returns `bio_links`, `pronouns`, `is_private` and `external_url`.
  - Confirm that the eye button sits beside the profile menu button and that the notice does not cover Instagram's own controls.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#watchlist).

### nav.launch-tab: Start page

- Source: v1.2.0 "Choose the launch tab" (`nav.launch-tab`).
- Feasibility: browser equivalent. The app's launch tab becomes the page Instagram Web opens on.
- Behavior:
  - With Start page on, opening Instagram fresh at its plain address (`/`, with no query) goes to the chosen page: Following feed (`/?variant=following`, the default), Favorites feed (`/?variant=favorites`), Messages, Explore, Reels, Your profile or Saved.
  - **Only a fresh visit:** the navigation type must be `navigate` (not `reload` or `back_forward`), the address must still be plain `/`, it must be within 15 seconds of loading, and it happens once per page load. Instagram's own Home button (an in-page navigation), reloading Home and going back all still show Home.
  - **How it navigates:** if Instagram's navigation link for the page is on screen (Messages, Explore, Reels, your profile), it is clicked, so Instagram changes page without reloading. Otherwise the address is replaced with `location.replace`, so no extra history entry is added.
  - Your profile and Saved wait until the signed-in account is confirmed. The feature restarts when the account is known, and decides then.
- Options: `startPage.enabled` (off), `startPage.page` (Following feed)
- Implementation: implemented (`src/features/start-page/`)
- Verification:
  - Fixture-tested: `tests/start-page.test.ts`: the fresh-visit rule, off by default, address replacement, link click without reload, fallback when the link is missing, waiting for the account, no action on reload, back/forward, another page or after the window, one decision per load across restarts, and catalog choices matching the pages.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: opening `/` went to `/?variant=following`, reloading plain Home stayed on Home, and with the feature off Home stayed Home.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: confirm that Instagram Web still serves the Following and Favorites feeds at `?variant=following` and `?variant=favorites`. Confirm that clicking the Messages link opens Messages without a reload. Confirm that the Home button still shows Home.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#start-page).

### ui.custom-date-format: Exact dates

- Source: v1.2.0 "Custom date formats" (`ui.custom-date-format`).
- Feasibility: browser equivalent
- Behavior:
  - Every `<time datetime="…">` on Instagram, such as post ages, comments and messages where Instagram marks them, shows its date in the chosen format instead of an age like "3d". The formats are "Dec 5, 2026", "Dec 5, 2026, 2:05 PM" (both in the browser's language), "2026-12-05" and "2026-12-05 14:05", all in the browser's time zone.
  - "Keep ages under a day" (on) leaves "5m" or "3h" as Instagram writes them.
  - **Instagram's text is never edited.** The element gets `data-thegram-date` and a `--thegram-date-size` variable holding its own font size. CSS sets the element's font size to 0 and shows the attribute through `::after` at the original size. Removing the attribute restores Instagram's text exactly, and React's text nodes are untouched.
  - New elements arrive through the shared DOM watcher. Recycled elements whose `datetime` changes are caught by one `MutationObserver` limited to that attribute. Elements inside TheGram's own UI are skipped.
- Options: `exactDates.enabled` (off), `exactDates.format` ("Dec 5, 2026"), `exactDates.keepRecent` (on)
- Implementation: implemented (`src/features/exact-dates/`)
- Verification:
  - Fixture-tested: `tests/exact-dates.test.ts`: the four formats, keeping recent ages, unreadable dates, off by default, marking without changing the text, posts added later, recycled `datetime` changes in both directions, TheGram's own elements skipped, exact restoration when turned off or by the kill switch, and observers released.
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: "6d" was shown as the date in each browser's language ("Dec 1, 2026" and "1 Dec 2026") at the original 16px size, Instagram's text stayed "6d", and turning it off restored the original rendering.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: confirm on the feed, a post page, comments and Messages that Instagram's times are `<time datetime>` elements, that the date fits beside the author name without wrapping, and that the hover title Instagram shows is unchanged.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#exact-dates).

### analyzer.followers: Follower analysis

- Merges the scan part of `analyzer.scan`, `analyzer.snapshots` (without rollback) and `analyzer.growth` (a chart across scans, not a separate page). Batch follow and unfollow actions are deliberately not offered.
- Sources: audit summary v1.3.0 "Follower/following scans", v1.3.2 "Analyzer snapshots and rollback", v1.3.3 "Growth page"; Inssist "Unfollowers tracking" (comparison); PRD Profiles and analytics "Follower and following analysis using authorized data", "Follower snapshots", "Growth visualization", "Non-follower identification", "Sorting and filtering", "User-controlled watchlists with conservative request pacing".
- Feasibility: browser equivalent
- Behavior:
  - On the signed-in account's own profile only, a "Follower analysis" button in the profile header opens a modal TheGram dialog: Escape and the backdrop close it, and focus returns to the button. Nothing is requested until the user presses "Scan now".
  - **Scan:**
    - The account's numeric id comes from one `web_profile_info` request.
    - Followers and then following are read from `/api/v1/friendships/<id>/{followers|following}/` at 50 per page, waiting 2.5 s plus up to 1 s of jitter between pages.
    - A 429 pauses for 1, 3, then 10 minutes before retrying the same page, and stops after that.
    - Lists over 10,000 are refused.
    - "Cancel scan" stops at once. Progress ("Reading followers… 350") is shown in a status line.
  - **Results:**
    - not following you back;
    - following you but not followed back;
    - new followers and lost followers since the previous scan (pending until a second scan).
    - Lists are sorted by username, show the first 100 with a count of the rest, and link to each profile.
  - **Storage:** the last 3 snapshots per account are kept as `[id, username]` pairs under `acct:<account>:followSnapshots`. Forgetting the account deletes them.
  - **Dashboard:** "Your history" shows the latest scan for the chosen account (counts and the four lists, first 50 names each), with Clear.
  - **Growth** (added 2026-12-08): the follower and following count of every scan, up to 200 scans, is kept under `acct:<account>:followCounts`. Each count is a few bytes, so the history outlives the three full snapshots. Scans saved before this existed are included from their snapshots. "Your history" draws two small charts, Followers and Following. Each shows the latest value, the change since the previous scan with its date, and a line placed by scan time. A crosshair and tooltip follow the pointer. When the chart has keyboard focus, the arrow keys, Home and End move between scans, and each one is announced. "Show as table" lists every scan. With a single scan, only the value is shown, and the note says the chart starts after the second scan. Clear scans and forgetting the account delete the counts too.
- Options: `followerAnalysis.enabled` (on; it only adds the button)
- Implementation: implemented (`src/features/follower-analysis/`, `src/instagram/friendships.ts`, `MEDIA_API.friendships`)
- Verification:
  - Growth fixture-tested in `tests/growth-chart.test.ts`: counts kept past the three snapshots, older snapshots included, bound and malformed entries, clearing and forgetting per account, ticks, delta text, single-scan state, keyboard reading and announcements, time-proportional placement, the table, and live updates in Your history. The UI audit renders it with six synthetic scans in Chrome and Firefox (0 issues, tooltip on the chosen scan; screenshot `dashboard-history-growth.png`).
  - Fixture-tested: `tests/follower-analysis.test.ts` (parsing, pagination and pacing, 429 handling, cancel, size cap, comparison, snapshot bound and per-account isolation, own-profile-only button, nothing read before Scan, full scan with results, dialog keyboard and cleanup).
  - Browser smoke-tested 2026-12-08 in Chrome 156 and Firefox 161: on the synthetic own profile, the modal dialog opened, and Scan against the harness's empty answers stopped with "Instagram answered in an unexpected way" and showed no results. Adding this step first exposed a hidden-dialog layer covering the page, now fixed.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: on your own profile, run a scan with a small account and confirm the counts match Instagram's. Unfollow-test with a second account, scan again, and confirm the lost follower is listed. Confirm the endpoint and field names (`users`, `pk`, `username`, `next_max_id`) in the Network panel, and that no 429 occurs at the default pace.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#follower-analysis).

### reels.auto-scroll: Reels auto-scroll

- Merges `reels.auto-scroll` and `reels.auto-scroll-skip-sponsored`.
- Sources: audit summary v1.2.2 "Auto-scroll reels"; v1.4.5 "Auto-scroll skips sponsored reels"; PRD Reels "Automatic scrolling", "Sponsored content filtering".
- Feasibility: browser equivalent
- Behavior:
  - **When a play counts:** in the Reels viewer, a play is complete when the playing video's time jumps from its last 1.5 s back to its first second. That covers a `timeupdate`, or for a looping video the `seeking` event of its restart. An `ended` event also counts.
  - After the chosen number of plays (1, 2 or 3), the next reel unit is scrolled into view, smoothly unless reduced motion is preferred. With "Skip sponsored reels", units with a whole-text "Sponsored" label are jumped over.
  - **What never counts:** a paused video, a hidden tab, another page, or a user's seek on a non-looping video.
  - Turning it off releases its listeners.
- Options: `reelAutoScroll.enabled` (off), `reelAutoScroll.plays` (choice, 1), `reelAutoScroll.skipSponsored` (on)
- Implementation: implemented (`src/features/reel-autoscroll/`)
- Verification:
  - Fixture-tested: `tests/reel-autoscroll.test.ts`.
  - Live Chrome 2026-12-11: pass. Turned on from popup search with the new "Turn on Reels auto-scroll" link; a 47 s reel moved on to the next when it ended, and the next reel sat centred in the viewer. Skipping sponsored reels was not seen (none came up). Live Firefox: pending.
- Remaining manual checks: turn it on, watch a reel to its end, and confirm the next one comes into view and starts. Confirm that pausing stops it, and that a sponsored reel is skipped. Check whether scrolling the unit into view is how Instagram's viewer moves to the next reel, or whether it needs its own scroller.
- Known limitations: Instagram's viewer may snap-scroll inside its own container. If `scrollIntoView` does not move it, auto-scroll does nothing and needs a live fix. Sponsored reels are recognized in English only.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): a real clip recorded in the page plays to its end, and the next reel is scrolled to the top.

### core.quick-access: Quick access (presets, favorites, recently changed)

- Sources: CLAUDE.md "User interface": "Include typo tolerant search and favorites and recently changed settings and presets" and "Keep profile switching and frequent actions … within reach in the popup". RyukGram v1.5.1 and v1.6.0 "feature flags with … presets" (`adv.experimental`) are related.
- Feasibility: direct support
- Behavior:
  - The dashboard's first section, "Quick access", has three cards:
    - **Presets** for the settings profile being edited:
      - "Private browsing": Ghost mode with every option;
      - "Focus": Fewer distractions, no Reels entry, a 30-minute Reels limit, videos start muted;
      - "Clean feed only";
      - "Reset to defaults".
      A preset first states what it does and how many settings it changes in the named profile, then applies only after "Apply …". It writes once (`setSettings`) and changes only the settings it names; Reset clears every change in that profile and keeps lists, history and other profiles.
    - **Favorites:** a star (☆/★, `aria-pressed`) beside every feature's switch adds the feature to Favorites, which shows its main switch. Favorites also appear in the popup's Quick actions, below Ghost mode.
    - **Recently changed:** the last 8 settings changed through a switch, newest first, each with its switch, so a change is one click to undo.
  - Favorites and recent changes are interface preferences of this browser (`quick:favorites`, `quick:recent`). They are not part of settings profiles or backups.
- Implementation: implemented (`src/core/settings/quick.ts`, `src/core/settings/presets.ts`, `setSettings` in `src/core/settings/store.ts`, `src/entrypoints/options/quick.ts`, stars in `src/entrypoints/options/main.ts`, popup favorites in `src/entrypoints/popup/main.ts`)
- Verification:
  - Fixture-tested: `tests/quick-access.test.ts` (favorites, recent list bound and recording from a control, preset change lists, every preset value valid, one-write apply, reset, confirmation flow and status, favorite and recent rows).
  - UI audit 2026-12-08, Chrome and Firefox: 0 issues on the popup and dashboard with the new section.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks: star two features and confirm they appear in Quick access and in the popup. Apply "Focus", confirm the stated count matches what changed, then "Reset to defaults".

### core.not-offered: Explaining what TheGram leaves out

- Source: CLAUDE.md "Explain unavailable controls".
- Behavior:
  - `src/features/not-offered.ts` lists 12 well-known RyukGram behaviors TheGram does not offer, each with a plain reason, in two groups:
    - not offered, to respect other people's privacy and choices (view-once replays, unsend logs, screenshot notices, poll answers, the Reveal blur, password-locked reels, batch unfollow, call recording);
    - not possible on Instagram Web (app icons and other device features, location and device IDs, Instants, touch gestures).
  - A dashboard search shows up to three matching items below the matching settings ("… related behaviors are not offered; see why below"). The popup shows one when no setting matches.
  - A collapsed "Not offered" section at the end of the dashboard lists them all.
- Verification: fixture-tested in `tests/not-offered.test.ts`. The test fails if a listed id is missing from this inventory or is not classified incompatible, unavailable or not offered here. The UI audit found 0 issues.

### dm.chat-backgrounds: Chat backgrounds

- Covers part of `dm.backgrounds`. Sources: audit summary v1.3.0, v1.3.2, v1.3.3 and v1.6.0 "Per-chat backgrounds, bubble tint, video/GIF backgrounds, background editor"; PRD Messages "Custom chat backgrounds", "GIF and video backgrounds".
- Feasibility: partial support. Preset backgrounds only; images, GIFs, videos and bubble tint are not offered yet.
- Behavior:
  - In a conversation (`/direct/t/<id>/`), the conversation's pane gets a background: the chat's own choice, else the default setting. The pane is the closest element holding the chat's header and its message box (`conversationPane`, `src/instagram/direct.ts`), so the inbox beside it is left out; until both exist it is `main`. The presets are dark so Instagram's text stays legible: Instagram's own, Pure black, Midnight, Forest, Dusk, Ocean, Ember. Since 1.0.4 the tinted presets start from a clearly visible color (a test keeps Instagram's grey text at 4.5:1 or more on every color stop).
  - Instagram's own layers over the messages are made see-through: three points in the message area are hit-tested (`CHAT_PANE`, `src/instagram/selectors.ts`), and a layer between those points and the pane is cleared when it spans most of the area and has an opaque dark color and no picture. Bubbles, menus, light surfaces and pictures are never cleared. Hit-testing runs for at most 12 page changes after the chat, its pane or a cleared layer changes, then stops until the next such change.
  - While Instagram is positively light, nothing is drawn (the presets are dark), and the menu's first row, disabled, says "Shows only while Instagram is dark".
  - A "Chat background" button before the message box opens a menu: "Same as every chat" or a preset, with the current choice marked.
  - Per-chat choices are kept for the confirmed account under `acct:<account>:chatBackgrounds` (at most 200 chats).
  - Attributes and stylesheet only; turning it off, choosing "Instagram's own" or leaving the chat removes the background and gives every cleared layer back.
- Options: `chatBackgrounds.enabled` (off), `chatBackgrounds.default` (choice, Pure black)
- Implementation: implemented (`src/features/chat-backgrounds/`, presets in `CHAT_BACKGROUND_PRESETS`)
- Verification:
  - Fixture-tested: `tests/chat-backgrounds.test.ts` (pane choice, layer clearing, release, the hit-test bound, light appearance, preset contrast).
  - Live Chrome, 2026-12-14, 1.0.3 (owner's report and screenshot): **failed**. With Dusk chosen, every sampled pixel of the conversation was `rgb(0, 0, 0)`, including the top-left corner where Dusk starts: Instagram's own layers covered the pane. Fixed in 1.0.4; the fix itself is not yet seen live.
  - Live Firefox: pending.
- Remaining manual checks: on the 1.0.4 build, open a chat, choose Dusk from the moon button, and confirm a purple tint behind the messages, strongest at the top-left; bubbles keep their colors; scrolling the messages and switching chats keep it; "Instagram's own" and turning the feature off bring back plain black. Set a per-chat background, then reload and confirm it is kept. If it is still black, Troubleshooting should show whether any element carries `data-thegram-chat-clear`.
- Known limitations: the header and the message box row keep Instagram's own color, so the background shows in the message area. A covering layer that is translucent, carries a picture (an Instagram chat theme) or ignores pointer events is not cleared. Until the header and message box both render, the background goes on `main`.
- Browser smoke-tested 2026-12-09 in headless Chrome 156.0.8078.48 and Firefox 161.0.1 (synthetic pages, `npm run smoke`): a chat gets the pure black background live; off removes it. That step read only the pane's own color and could not see the covering layer. Replaced 2026-12-14 (Chromium in the cloud container, see TESTING.md) by a step with an opaque layer over the messages, which checks what is visible in the middle of the messages.

### confirm.actions: Confirm actions

- Merges `confirm.like`, `confirm.reel-like`, `confirm.story-like`, `confirm.follow`, `confirm.unfollow`, `confirm.comment`, and since 2026-12-08 `confirm.repost`, `confirm.call` and `confirm.follow-request-accept`, each its own option. Voice messages, reactions, stickers, notes and DM themes remain separate rows.
- Sources, quoted from pages read on 2026-12-07:
  - README: "Optional confirmations for likes, follows, reposts, calls, comments, and more"
  - v1.2.0: "Confirm unfollow"
  - v1.3.0: "Confirm-action dialogs now show which action you're confirming"
  - v1.4.0: "Follow confirmation works again on Instagram 443"
  - PRD Interaction safeguards: "Configurable confirmation dialogs for accidental likes, follows, unfollows, comments, reactions, …"
- Feasibility: browser equivalent
- Behavior:
  - A capture-phase listener on the document holds the action before Instagram's own handlers see it, for:
    - a click or Enter/Space on a Like control (a clickable element whose only labelled icon is the "Like" heart);
    - a double click on a post's photo;
    - "Follow" or "Follow Back";
    - "Unfollow";
    - posting a comment, by the Post button or Enter.
  - A small question appears beside the pressed button and names the action ("Like this post?", "Unfollow this account?").
  - Confirming performs the original action once. Cancel, Escape, a click elsewhere or scrolling leave it undone, and focus returns to the button.
  - The story viewer's heart is its own option ("Like this story?").
- Added 2026-12-08:
  - a control whose only labelled icon is "Repost" ("Repost this to your followers?");
  - "Audio call" or "Video call" ("Start a call?");
  - a "Confirm" button whose row also holds a "Delete" button, a follow request ("Accept this follow request?"). "Confirm" buttons elsewhere are never caught.
- Options: `confirmActions.enabled` (off by default, as upstream makes confirmations optional), `confirmActions.likes`, `confirmActions.storyLikes`, `confirmActions.follows`, `confirmActions.unfollows`, `confirmActions.reposts`, `confirmActions.calls` (on), `confirmActions.comments`, `confirmActions.requests` (off)
- Implementation: implemented (`src/features/confirm-actions/`, `CONFIRM_SELECTORS`, `FOLLOW_TEXTS`, `UNFOLLOW_TEXTS`, `POST_COMMENT_TEXTS` in `src/instagram/selectors.ts`)
- Verification:
  - Fixture-tested: `tests/confirm-actions.test.ts`
  - Browser smoke-tested in Chrome 156.0.8078.48 and Firefox 161.0.1: after turning it on with the keyboard, a like waited for "Like this post?" and happened exactly once after confirming.
  - Live Chrome: pending. Live Firefox: pending.
- Remaining manual checks (English interface): like a post, a reel and a story; follow and unfollow from a profile; double-click a photo; post a comment by Enter. Each must ask first and act exactly once after confirming. Confirm that Unlike is not asked.
- Known limitations: English labels only (see COMPATIBILITY.md). Whether Instagram Web's double-click like uses a `dblclick` event is unverified; if it does not, double-click likes are not caught.
- Addition 2026-12-09: "Confirm voice messages" (`confirmActions.voice`, off) asks before the microphone button in a chat starts recording; only on `/direct/` pages. Fixture-tested; label modeled.

### theme.oled: OLED dark

- Sources, quoted from the release pages read on 2026-12-07:
  - RyukGram v1.2.2 (2026-04-24): "Theme settings — force dark mode, Full OLED, OLED chat theme, and keyboard theme picker"
  - RyukGram v1.3.0 (2026-05-26): "Theme picker (Off / Light / Dark / OLED) with a Force-theme toggle, replacing the separate Force-dark and Full-OLED switches"
  - RyukGram v1.3.0 fix: "OLED keyboard reverting to translucent on focus"
  - PRD Appearance "Light, dark and AMOLED themes"
  - Neither release page says which surfaces the OLED theme turns black. The browser behavior below is TheGram's own design.
- Feasibility: partial support. Light and Dark are Instagram Web's own appearance setting. OLED is layered on top of Instagram's dark mode. Force theme, the OLED chat theme as a separate switch, and the keyboard theme are tracked separately below.
- Behavior:
  - While Instagram shows its dark appearance, the page and panel backgrounds become pure black. Menus and dialogs stay at `rgb(12, 12, 12)` so their edges stay visible.
  - The feature sets Instagram's own color variables with one stylesheet. A variable is changed only if the page defines it and its current value is already dark and opaque. A light or translucent value is never changed.
  - Switching Instagram between light and dark is followed live. Detection is a targeted observer on the class and style of `<html>` and `<body>` plus the system color-scheme query and navigation, with no polling.
  - Turning the feature off, pausing TheGram or changing accounts restores Instagram's colors without a reload.
  - The dashboard preview shows dark grey next to OLED and follows the Full OLED option.
- Options (independently configurable):
  - `oledTheme.enabled`: master switch, **on by default** (user direction, 2026-12-07: "full oled by default")
  - `oledTheme.fullBlack`: "Full OLED", which makes menus and dialogs black too (requires the master switch, **on by default**)
  - Removed 2026-12-07: `oledTheme.extensionPages`. Each extension page supplies its own appearance. The stored value is ignored.
  - Both switches remain in the dashboard so OLED dark can still be turned off (CLAUDE.md requires every feature to be switchable). The in-page panel has no OLED switch.
- Implementation: implemented (`src/features/oled-theme/`, `THEME_VARIABLES` in `src/instagram/selectors.ts`, `src/ui/theme.ts`, `src/ui/tokens.css`)
- Verification:
  - Fixture-tested: `tests/oled-theme.test.ts` (color parsing, planning, real cascade in happy-dom, live light/dark switching, cleanup, kill switch, page without known variables, extension-page theme), `tests/search.test.ts`
  - Browser smoke-tested (`npm run smoke`, 2026-12-07) in Chrome 156.0.8078.48 and Firefox 161.0.1 on a synthetic dark page with Instagram-like variables:
    - a keyboard toggle in the dashboard turned `--ig-secondary-background` from `18, 18, 18` to `0, 0, 0` and the body black, live;
    - elevated surfaces became `12, 12, 12`, and text and light surfaces were untouched;
    - pausing and turning the feature off restored the original colors.
  - Live Chrome: pending. Live Firefox: pending. The variable names come from the fixture model and have not been compared with live Instagram.
  - 2026-12-07, after the live flicker report: each evaluation takes the theme's attribute off and forces a style read. That can restart Instagram's color transitions and flash surfaces grey. Evaluation used to run on every `class` or `style` change of `<html>` or `<body>`, and Instagram makes those constantly. It now runs only when the theme inputs change (classes, inline custom properties, the system color scheme), and on navigation. Fixture test: unrelated inline style changes cause no evaluation; confirmed to fail without the change. Whether this was the live flicker is unconfirmed.
- Remaining manual checks (both browsers, signed in, Instagram set to dark with More → Switch appearance):
  1. In DevTools, on `<html>`, record which of the names in `THEME_VARIABLES` Instagram defines in dark mode and their formats. Update `src/instagram/selectors.ts` and `THEME_FIXTURE_CSS` together.
  2. Turn on OLED dark. Confirm the feed, sidebar, Messages list and conversation, search panel and profile page show black backgrounds, and that menus and the post dialog stay distinguishable.
  3. Switch Instagram to light mode without reloading and confirm TheGram changes nothing. Switch back and confirm black returns.
  4. With the page's DevTools console open, confirm the warning `[TheGram] oledTheme: warning (dark page without known color variables; …)` does not appear. It means none of the variable names matched.
- Known limitations: see [COMPATIBILITY.md](COMPATIBILITY.md#oled-dark).

## Inventory (first pass, not exhaustive)

Unless a row says otherwise, feasibility is **unassessed**, implementation is **not started** and verification is **none**.
Rows that merge behaviors from several releases list every source. Independently configurable options stay as separate rows.
Rows already decided as never-build, and rows cut as low value, are listed under "Dropped from the inventory" at the end of this file.
- **Live, Chrome, 2026-12-09** (signed-in account, TheGram build of that day): Instagram's dark mode class `__fb-dark-mode` is on `<html>` and `--ig-primary-background` computed to `0, 0, 0` with TheGram on.

### Links and sharing

| ID | Behavior | Source |
| --- | --- | --- |
| links.copy-clean-link | Copy clean link for posts and reels (assessed above) | v1.1.5.1, v1.2.0, v1.4.0, PRD |
| links.strip-tracking-native | Rewrite native "Copy link" output (assessed above) | v1.1.5.1, v1.4.0 |
| links.strip-tracking-opened | Strip tracking from opened links. Browser equivalent in `links.strip-tracking-opened` (Direct outside links): skips Instagram's redirect and removes tracking tags | v1.1.5.1, v1.4.5, PRD |
| links.strip-menu | Choose tracking parameters to remove (assessed above) | v1.4.5 |
| links.domain-replace | Embed domain replacement with presets and custom domains (assessed above) | v1.1.5.1, v1.2.2, v1.4.0 |
| links.open-external | Open links externally (assessed above) | v1.1.5.1, v1.4.5, PRD |
| links.copy-story | Copy story links. Implemented in `stories.tools` | v1.6.0, PRD |
| links.clipboard-open | Open an Instagram link or username from the clipboard via Search. Browser equivalent in `links.open-from-popup` (paste into the popup's search) | v1.2.2, v1.6.0 |
| links.profile-copy-url | Tracking removal applied to the profile "Copy URL" action. Browser equivalent in `profile.tools`: "Copy profile link" copies `https://www.instagram.com/<name>/` with nothing else | v1.3.0 |
| links.audio-page | Reels audio page: copy link, download, share, save. **Not assessed, needs a live look** at the web audio page; the reel audio button already saves a reel's own sound | v1.3.0 |

### Feed, Explore and search

| ID | Behavior | Source |
| --- | --- | --- |
| feed.hide-stories-tray | Hide the stories tray. Implemented in `filter.distractions` | v0 |
| feed.hide-feed | Hide the whole feed. Implemented in `filter.distractions` (Home feed option) | v0 |
| feed.hide-suggested-posts | Remove suggested posts. Implemented in `filter.clean-feed` | v0 |
| feed.hide-suggested-reels | Remove suggested reels. **Implemented in `filter.clean-feed`** ("Hide suggested reels", on): posts and rows of reels headed "Suggested reels" or "Reels for you"; suggested reels labelled "Suggested for you" were already covered by suggested posts. Labels modeled, English only; fixture-tested (`tests/cheap-extensions.test.ts`) | v0 |
| feed.hide-threads-posts | Remove Threads posts and promotion. Threads links and promotions implemented in `filter.clean-feed` | v0, PRD |
| feed.disable-autoplay | Turn off autoplay. Feed videos implemented in `filter.distractions` | v0 |
| feed.hide-counts | Hide like, comment and share counts. Implemented in `filter.distractions`, except comment counts in "View all" links | v1.2.0 |
| feed.hide-repost-button | Hide the repost button. Implemented in `nav.simplify` (opt-in) | v1.1.5.1 |
| feed.hide-social-context | Hide the social-context overlay. **Implemented in `filter.distractions`** ("Hide who you know", opt-in): "Followed by alex and 3 others" and "alex liked this" lines with the avatars beside them. Modeled, English only; fixture-tested (`tests/cheap-extensions.test.ts`) | v1.3.0 |
| feed.grid-layout | Grid feed with hold menu (like, follow, profile, expand, share, copy link). **Not assessed, needs a live look** at the web feed's container before a CSS grid can be tried; the hold menu is a touch gesture | v1.3.3, PRD |
| feed.engagement-filters | Feed engagement filters. Browser equivalent in `filter.content`: like-count ceiling and floor for posts | v1.4.5 |
| explore.hide-grid | Hide the Explore grid. Implemented in `filter.distractions` | v0 |
| search.no-recent | Don't save recent searches. Implemented as a Ghost mode option (`privacy.ghost-mode`, off by default) | v0 |
| search.hide-trending | Hide trending searches. Not assessed: TheGram has no evidence yet that Instagram Web shows trending searches; needs a live look | v0 |
| search.hide-suggestions | Hide search suggestions. Not assessed: what the web search panel suggests needs a live look | v1.4.5, PRD |
| comments.download-gif | Download GIF comments. **Not assessed, needs a live look:** how Instagram Web renders GIF comments, and from which host, is unknown; a non-Instagram host would need a new permission | v1.1.5.1 |
| comments.hide-sponsored | Hide sponsored posts between comments. Not assessed: needs a live look at whether web comment lists carry them | v1.5.1 |

### Content filtering

| ID | Behavior | Source |
| --- | --- | --- |
| filter.ads | Hide ads and sponsored content, configurable per surface. Feed part implemented in `filter.clean-feed`; stories, reels, Explore and shopping not started | v0, v1.3.0, v1.6.0, PRD |
| filter.ai-posts | Filter AI posts. **Implemented in `filter.clean-feed`** ("Hide posts marked as AI", opt-in): posts carrying Instagram's "AI info" label; unlabelled AI content cannot be recognized. Modeled, English only; fixture-tested | v1.6.0 |
| filter.reels | Content filter for reels. Implemented in `filter.content` ("Also in Reels") | v1.6.0, PRD |
| filter.stories | Content filter for stories. Hidden accounts implemented in `filter.content` (tray and viewer); words not possible (story text is not in the page) | v1.6.0, PRD |
| filter.hidden-words | Hidden words. Implemented in `filter.content` (posts and reels; comments not yet) | v1.6.0, PRD |
| filter.hidden-accounts | Hidden accounts. Implemented in `filter.content` | v1.6.0, PRD |
| filter.engagement-thresholds | Engagement thresholds. Browser equivalent in `filter.content`: "Hide posts with more likes than" (10,000 to 1,000,000) and "with fewer likes than" (10 to 1,000); views and comments not used | v1.6.0, PRD |
| filter.music-cards | Hide music cards. **Not assessed, needs a live look:** no music card is known in Instagram Web's feed; the clean-feed heading mechanism can take the label once seen | v1.6.0, PRD |
| filter.trending-cards | Hide trending cards. **Not assessed, needs a live look:** no trending card is known in Instagram Web's feed | v1.6.0, PRD |
| filter.suggested-cards | Hide suggested cards. **Implemented by `filter.clean-feed`'s "Hide suggested accounts"**: the "Suggested for you" cards of people to follow are the suggested cards Instagram Web shows | v1.6.0 |
| filter.surveys | Block surveys and survey cards. **Not assessed, needs a live look:** whether Instagram Web shows feed surveys, and with which label, is unknown | v1.3.3, v1.6.0, PRD |
| filter.suggested-accounts | Hide suggested accounts and users. Feed and side column implemented in `filter.clean-feed` | v0, v1.3.2, PRD |
| filter.suggested-chats | Hide suggested chats. **Not assessed, needs a live look:** the web inbox is not known to suggest chats; the share sheet's "Suggested" list is needed to send, so it is not hidden | v0 |
| filter.meta-ai | Remove Meta AI, per surface, including the share sheet and Restyle. Buttons and prompts labelled Meta AI implemented in `filter.clean-feed` | v0, v1.5.0, v1.5.1, v1.6.0, PRD |
| filter.threads-button | Hide the Threads button. Implemented in `filter.clean-feed` | v1.4.0 |
| filter.shop-button | Hide the Shop button. Not assessed: no Shop entry is known on current Instagram Web; needs a live look | v1.5.0 |
| filter.lives | Hide lives. Implemented in `filter.clean-feed` (opt-in, stories tray) | v1.5.1 |

### Reels

| ID | Behavior | Source |
| --- | --- | --- |
| reels.persistent-scrubber | Scrubber that stays visible. Implemented in `reels.video-controls` (seek bar) | v0, PRD |
| reels.no-auto-unmute | No auto-unmute. Implemented in `reels.video-controls` (start every video muted) | v0 |
| reels.pause-play | Better pause/play with auto-unmute. **Browser equivalent in `reels.video-controls`** ("Keyboard shortcuts", on): K pauses or plays the video being watched, M mutes, J and L skip 5 seconds; never while typing. Auto-unmute on play is not reproduced. Fixture-tested | v1.1.4 |
| reels.hide-header | Hide the header. **Not assessed, needs a live look:** Instagram Web's Reels page is not known to have the app's header bar | v0 |
| reels.hide-blend | Hide the Blend button. **Not assessed, needs a live look:** Blend is not known on Instagram Web | v0 |
| reels.disable-scrolling | Disable scrolling. **Implemented in `nav.simplify`** ("Lock scrolling in Reels", opt-in): wheel and arrow, page and space keys no longer move to another reel; Instagram's own up and down buttons still work. fixture-tested 2026-12-09 | v0 |
| reels.limit-count | Reel count limit. Implemented in `reels.limits` | v0, v1.4.5, PRD |
| reels.limit-time | Reel limit by time. Implemented in `reels.limits` | v1.4.5, PRD |
| reels.limit-weekday | Reel limits by weekday. Partial in `reels.limits`: weekdays and weekends, not each day | v1.5.0, PRD |
| reels.limit-exemptions | Limits with exemptions and a strict countdown. Exemptions implemented in `reels.limits`; the countdown before turning limits off is not | v1.6.0, PRD |
| reels.usage-dashboard | Usage dashboard with strict mode. Implemented in `reels.limits` (dashboard "Your history", 14 days) | v1.4.5, PRD |
| reels.auto-scroll | Auto-scroll reels. Implemented in `reels.auto-scroll` (assessed above) | v1.2.2, PRD |
| reels.auto-scroll-skip-sponsored | Auto-scroll skips sponsored reels. Implemented in `reels.auto-scroll` | v1.4.5, PRD |
| reels.playback-menu | Reels playback menu and redesigned controls. **Browser equivalent in `reels.playback-speed` and `reels.video-controls`:** speed button, seek bar, picture in picture and keyboard shortcuts beside each video; no separate menu | v1.3.3, v1.4.5, PRD |
| reels.engagement-filters | Reel engagement filters. Partial in `filter.content`: the like thresholds apply to reels with "Also in Reels"; view counts are not used | v1.3.3, PRD |
| reels.hold-controls-pip | Hold controls with picture-in-picture. Picture-in-picture button implemented in `reels.video-controls`; hold gesture not reproduced | v1.4.0, PRD |
| reels.remember-speed | Remembered playback speed. Implemented in `reels.playback-speed` | v1.4.5, PRD |
| reels.hide-friend-avatars | Hide friends' avatars on Reels. **Partial in `filter.distractions`** ("Hide who you know"): "alex liked this" lines and their avatars are hidden wherever they appear; the Reels markup itself needs a live look | v1.3.0 |
| reels.carousel-bulk-download | Bulk download for photo-carousel reels. **Implemented in `dl.posts`:** a carousel saves every item it has in one job | v1.3.0 |
| reels.author-date | Reel dates shown by the author. Implemented in `reels.video-controls` (opt-in date pill) | v1.6.0 |
| reels.music-info | Recognize the music of a reel or video. **Partial, implemented in `reels.video-controls`** (opt-in song pill): shows the song or original sound Instagram credits and copies its name. Recognizing uncredited audio is not offered (COMPATIBILITY.md, "Video controls") | owner request 2026-12-08 |

| dl.author-folders | Folder per author for downloads and the Gallery. **Implemented** (2026-12-08, owner request): downloads default to `TheGram/<username>/<date>_<code>` (audio too); Save to Gallery files into a collection named for the author, made on first use. Fixture-tested (`tests/author-folders.test.ts`); not seen live | owner request 2026-12-08 |
| reels.series-download | Download every episode of a series. **Not assessed, needs a live look:** series are not known on Instagram Web | v1.6.0 |

### Downloads and media

| ID | Behavior | Source |
| --- | --- | --- |
| dl.posts | Download posts. Implemented (assessed above) | v0, v1.1.4, PRD |
| dl.reels | Download reels. Implemented in `dl.posts` | v0, v1.1.4, PRD |
| dl.stories | Download stories, including from the story overlay. Implemented in `stories.tools` (highlight videos streamed as blob: excepted) | v0, v1.1.4, PRD |
| dl.profile-picture | Save profile pictures, HD from the story tray. From the profile page implemented in `profile.tools`; from the story tray not started | v0, v1.2.0, PRD |
| dl.highlight-covers | Download highlight covers. Implemented in `profile.tools` | v1.1.5.1, PRD |
| dl.buttons | Download buttons on feed, reels and stories. Feed and reels implemented in `dl.posts`; stories not started | v1.1.4 |
| dl.hud | Non-blocking download progress pill. Browser equivalent in `dl.posts`: progress shows on the button itself | v1.1.4, PRD |
| dl.album | Optional named album. **Partial:** browsers have no photo albums; `dl.posts` offers an "TheGram" folder inside the downloads folder (on or off), not named albums | v1.1.5.1, v1.3.0 |
| dl.hd | HD downloads up to 1080p, full resolution, higher-quality CDN images. **Implemented in `dl.posts`:** always saves the largest photo and video version Instagram offers this account. Higher-quality video tracks that Instagram serves only as separate DASH video and audio are not combined, because TheGram does not re-encode or mux (COMPATIBILITY.md, "Downloads") | v1.2.0, v1.3.0, v1.4.0, PRD |
| dl.audio-only | Audio-only quality option. Implemented in `dl.posts` (audio button on reels, opt-in) | v1.2.2, PRD |
| dl.manager | Download manager with parallel queue (rebuilt in v1.3.3). Implemented in `dl.posts` (3 at once) | v1.3.0, v1.3.3, PRD |
| dl.progress | Live progress percentage. Partial in `dl.posts`: files done of total; no byte percentage (would need polling) | v1.3.0, PRD |
| dl.retry | Auto-retry. Implemented in `dl.posts` | v1.3.0, PRD |
| dl.background | Background downloads. Implemented in `dl.posts` (the browser keeps downloading after the tab closes) | v1.3.0 |
| dl.duplicate-check | Duplicate checks before saving. Partial in `dl.posts`: posts saved before are marked; the browser renames, never overwrites | v1.4.0, PRD |
| dl.filename-prefix | Optional filename prefix. Browser equivalent in `dl.posts`: a choice of four naming patterns (account_code, date_account_code, a folder per account, code only); free text is not offered | v1.4.0, PRD |
| dl.save-all-profile | Save All from any profile. Implemented in `profile.tools` (last 12, last 50, or all up to 500 posts) | v1.5.0 |
| dl.save-all-tagged | Save All for tagged posts. Implemented in `profile.tools` (last 50 tagged posts) | v1.6.0 |
| media.viewer-zoom | Media viewer with zoom. Browser equivalent in `media.viewer-zoom` (Full-size photos) for post photos; profile pictures in `profile.tools`; videos not included | v1.2.0, PRD |
| media.player | Player with pinch zoom and PiP. **Partial:** picture in picture in `reels.video-controls`; pinch zoom is a touch gesture (browser zoom is the web equivalent) | v1.5.0, PRD |
| media.skip-sensitive-covers | Skip sensitive-content covers. Implemented in `filter.clean-feed` (opt-in) | v1.3.0 |
| media.expanded-start-muted | Start expanded videos muted. Implemented by `reels.video-controls` "Start every video muted", which covers every video | v1.3.0 |
| media.always-mute | Always mute. Implemented in `reels.video-controls` | v1.4.0 |

### Gallery

| ID | Behavior | Source |
| --- | --- | --- |
| gallery.local | On-device Gallery for photos, videos and audio, with per-account storage and a Save to Gallery choice on posts and Reels. A signed-in CDN check is pending.. **Implemented in `gallery.local`** (assessed above) | v1.3.0, PRD |
| gallery.send | Send from the gallery or photo library. Browser equivalent, native: Instagram Web's message box has its own file picker | v1.3.0 |
| gallery.import | Import your own files. Implemented in `gallery.local`: Add files or drop them on the Gallery page; export as ZIP | v1.3.3, PRD |
| gallery.limits | Gallery media limits. Implemented in `gallery.local`: 500 MB per file and 5,000 items per account, refused with the reason | v1.4.5 |
| gallery.multi-select | Multi-select in the picker. Implemented in `gallery.local`: select items to move, export or delete together | v1.5.0 |
| gallery.audio-categories | Audio categories. Browser equivalent in `gallery.local`: audio files go in collections and get tags, like photos and videos | v1.5.0 |
| gallery.audio-download | Audio download. **Implemented in `dl.posts`** (2026-12-09): the reel audio button opens the same menu as the download button, with Download locally and Save to Gallery; audio is filed in the author's collection. Fixture-tested (`tests/downloads.test.ts`) | v1.6.0 |
| gallery.locked-folders | Passcode-locked folders. Implemented in `gallery.local`: protected collections, encrypted with AES-256-GCM from a PBKDF2 passcode key | v1.6.0, PRD |
| gallery.free-crop | Free crop in the video editor. Partial in `gallery.local`: photos can be cropped (free, square, 4:5, 16:9) and rotated, saved as a copy; videos are not edited | v1.6.0, PRD |

### Stories and notes

| ID | Behavior | Source |
| --- | --- | --- |
| stories.block-seen | Story seen-receipt blocking. Implemented as part of `privacy.ghost-mode` (assessed above) | v0, v1.1.4, PRD |
| stories.keep-unseen-visual | Keep stories visually unseen. **Not assessed, needs a live look:** whether Instagram Web keeps a story ring colored when Ghost mode holds the seen signal back, or greys it locally anyway | v1.1.4 |
| stories.keep-seen-local | Keep stories marked seen locally. **Implemented in `privacy.ghost-mode`** ("Show stories I watched as seen", on while story views are held): tray items of accounts whose stories you opened in the last day are dimmed, per account. fixture-tested 2026-12-09 | v1.2.2 |
| stories.manual-seen | Manual mark-as-seen with allow-list. **Implemented:** "Mark as seen" in the Story tools menu sends the view Ghost mode held back for that story; the allow-list is `privacy.block-lists` ("Accounts that see my story views"). fixture-tested 2026-12-09 (`tests/ghost-extras.test.ts`) | v1.1.4 |
| stories.no-auto-advance | No story auto-advance. Partial in `stories.tools` (video stories pause just before their end; photo stories still advance) | v1.1.4, PRD |
| stories.advance-after-seen | Move to the next story after marking seen or liking. **Implemented in `stories.tools`** ("Move on after a like or reply", opt-in): presses Instagram's Next control 0.6 s after a like. fixture-tested 2026-12-09 | v1.1.5.1 |
| stories.advance-after-reply | Auto-advance after a reply. **Implemented in `stories.tools`** (same option): after Enter in the reply field with text. fixture-tested 2026-12-09 | v1.2.0 |
| stories.view-mentions | View story mentions and a mentions button. Implemented in `stories.tools` (mentions listed in the story menu) | v1.2.0, v1.3.0 |
| stories.hide-suggested | Hide suggested stories. **Not assessed, needs a live look:** suggested stories are not known on Instagram Web | v1.2.0 |
| stories.hide-midcards | Hide story midcards. **Not assessed, needs a live look:** midcards are not known on Instagram Web | v1.3.0 |
| stories.viewers-tools | Filter, sort, pin and search story viewers. **Partial in `profile.list-filter`** (Find in lists): the viewer list is searchable like other account lists; sorting and pinning viewers are not offered. Whether the web viewer list is a dialog of profile links needs a live look | v1.3.2, v1.3.3, PRD |
| stories.own-archive | Archive of every story you post, thumbnails-only mode. **Partial in `stories.tools`** ("Keep my stories in the Gallery", opt-in): each of your own stories you look at in this browser is saved once to the Gallery's "my-stories" collection; stories never opened here are not archived, and there is no thumbnails-only mode. fixture-tested 2026-12-09 (`tests/archive-and-notifications.test.ts`) | v1.3.3, v1.5.1, PRD |
| stories.stats | Story stats, views chart and audience list. **Not assessed, needs a live look** at what the web story viewer shows its owner; the audience list itself is searchable with `profile.list-filter` | v1.4.0, PRD |
| stories.playback | Story playback speed, seek and pause. **Implemented:** speed in `reels.playback-speed`, seek in `reels.video-controls`, K to pause or play in `reels.video-controls` keyboard shortcuts; Instagram's own pause stays | v1.4.0, PRD |
| stories.pip | PiP in stories. Implemented in `reels.video-controls` | v1.5.0 |
| stories.hide-comments | Hide story comments. **Not assessed, needs a live look:** whether Instagram Web shows comments on stories is unknown | v1.6.0, PRD |
| live.toggle-comments | Toggle live comments. **Not assessed, needs a live look** at the web live viewer | v1.2.2 |
| notes.hide-tray | Hide the Notes tray. **Implemented in `dm.chat-tools`** ("Hide the Notes row", opt-in): the row holding "Your note" in Messages. Label modeled, English; fixture-tested 2026-12-09 | v0 |
| notes.copy | Copy notes and download their media. **Not assessed, needs a live look** at how the web inbox shows a note | v1.2.0 |

### Messages

| ID | Behavior | Source |
| --- | --- | --- |
| dm.keep-own-unsends | Keep messages you unsend yourself. **Not assessed, needs a live look** at the web message menu's Unsend flow; only your own message text would be kept | v1.3.3 |
| dm.manual-seen | Mark messages seen manually. **Implemented in `privacy.ghost-mode`** ("Mark as read" button in chats, on while read receipts are held): sends the read receipt held back for that chat. fixture-tested 2026-12-09 | v0 |
| dm.mark-seen-local | Mark chats seen locally only. **Partial in `privacy.ghost-mode`** ("Show chats I opened as read"): inbox rows of chats opened in this browser lose their bold unread text; Instagram's unread dot is not recognized yet (live look). fixture-tested 2026-12-09 | v1.3.3 |
| dm.read-receipt-modes | Read receipt modes. Toggle mode implemented as part of `privacy.ghost-mode` (partial support); button mode not started | v1.1.5.1, PRD |
| dm.auto-seen-triggers | Auto-seen while typing, on story like, on interaction, on reply or reaction. **Partial in `privacy.ghost-mode`** ("Mark a chat read when I reply", opt-in): after you send a message; typing, likes and reactions as triggers are not offered. fixture-tested 2026-12-09 | v1.1.5.1, v1.2.0 |
| dm.no-typing | No typing status. Implemented as part of `privacy.ghost-mode` (assessed above) | v0, PRD |
| dm.disappearing-media | Download and mark disappearing DM media, overlay controls. Downloading disappearing media is **incompatible with security and privacy**; marking and overlay controls are unassessed | v1.1.5.1, v1.2.2 |
| dm.templates | Saved message templates for DMs, stored locally per account. Implemented (assessed above), stored per settings profile | Inssist ("DM templates") |
| dm.auto-save-people | Auto-save from chosen people. The view-once part is **incompatible with security and privacy**; saving permanent media is unassessed | v1.6.0 |
| dm.voice-download | Download DM voice notes with options. Implemented in `dl.posts` when the voice note plays from a direct media file; no options | v1.1.5.1, v1.3.0, PRD |
| dm.backgrounds | Per-chat backgrounds, bubble tint, video/GIF backgrounds, background editor. Partial in `dm.chat-backgrounds`: preset backgrounds for all chats or per chat; no bubble tint, images, videos or editor | v1.3.0, v1.3.2, v1.3.3, v1.6.0, PRD |
| dm.hide-call-buttons | Hide call buttons. Implemented in `nav.simplify` | v1.2.0, PRD |
| dm.favorite-gifs | Pinned favorite GIFs, copy GIF link. **Not assessed, needs a live look** at the web GIF picker | v1.3.2, v1.3.3, PRD |
| dm.hide-reels-in-chats | Hide reels in chats. **Implemented in `dm.chat-tools`** ("Fold reels sent to me", opt-in): a one-line note with Show replaces each shared reel. fixture-tested 2026-12-09 | v1.4.0 |
| dm.hide-story-rings | Hide story rings in the inbox. **Not assessed, needs a live look:** whether the web inbox draws story rings around avatars is unknown | v1.6.0 |
| share.pin-recipients | Pin recipients in the share sheet. **Implemented in `dm.chat-tools`** ("Pinned people in the Share list", list in the dashboard, up to 20): pinned rows get a CSS order. Live look needed: the list must be a flex container. fixture-tested 2026-12-09 | v1.3.0, PRD |
| share.hide-send-to-group | Hide the "send to group" row, optional confirm. **Not assessed, needs a live look** at the web Share dialog | v1.3.0 |
| share.hide-hidden-chats | Hide hidden chats from the share sheet. **Implemented in `dm.chat-tools`**: a hidden one-to-one chat's person is left out of the Share list (matched by username). fixture-tested 2026-12-09 | v1.5.0 |
| msg.messages-only | Messages-only mode, switch without restart, reworked page. Implemented in `nav.simplify` (browser equivalent: covered pages, trimmed sidebar) | v1.2.0, v1.4.0, v1.5.0, PRD |
| msg.messages-only-schedules | Messages-only schedules. Implemented in `nav.simplify`: "When Messages-only mode applies" (always, work hours, school hours, evenings and nights, weekends) | v1.5.0, PRD |
| msg.hide-tabbar | Hide the tab bar in Messages-only mode. Partial in `nav.simplify`: the sidebar keeps Messages, profile and More so navigation stays possible | v1.2.2 |

### Profiles, analyzer and watchlist

| ID | Behavior | Source |
| --- | --- | --- |
| profile.copy-info | Copy username, name, bio; "copy all info" with customizable sections. Implemented in `profile.tools` (sections fixed, not customizable) | v1.1.5.1, v1.3.0, PRD |
| profile.follow-indicator | Follow indicator. Implemented in `profile.tools` ("Follows you", opt-in) | v1.2.0 |
| profile.photo-zoom | Full-screen profile photo zoom. Browser equivalent in `profile.tools` ("View profile picture", zoom up to 6×) | v1.2.0 |
| profile.full-counts | Full follower and post counts. Implemented in `profile.tools` | v1.3.0, PRD |
| profile.grid-overlays | Views, likes and date overlays on grid cards. Implemented in `profile.tools` (opt-in) | v1.3.0, PRD |
| profile.follower-lists | Filter, sort and search follower lists. **Partial in `profile.list-filter`** (Find in lists): a search box over followers, following, likes and viewer lists, matching username and name; loaded rows only; sorting not offered. fixture-tested 2026-12-09 | v1.3.0, v1.3.2, PRD |
| profile.visit-history | Visited-profiles tracker, private history with notes. Tracker and dashboard list implemented in `profile.tools`; notes not started | v1.3.0, v1.4.5, PRD |
| profile.follow-requests-log | On-device log of follow requests. **Implemented in `profile.follow-requests`** (opt-in): requests you send from this browser, per account, with pending, accepted or no longer pending, listed in Your history. fixture-tested 2026-12-09 | v1.3.2, PRD |
| profile.declined-warning | Warn when following someone who declined you before. **Browser equivalent in `profile.follow-requests`** ("Tell me when a request ended"): a note on the profile of someone whose request is no longer pending. Instagram does not say "declined", so neither does the note. fixture-tested 2026-12-09 | v1.5.0 |
| profile.hide-highlights | Hide the highlights row. Implemented in `filter.distractions` | v1.3.2 |
| analyzer.scan | Follower/following scans with batch actions, background scans. Scans implemented in `analyzer.followers` (own account, on request); batch actions not offered (automated actions on the account, out of scope as with Inssist's autopilot); background scans not offered | v1.2.2, v1.3.2, PRD |
| analyzer.snapshots | Analyzer snapshots and rollback of a bad scan. Snapshots implemented in `analyzer.followers` (last 3); rollback not started | v1.3.0, v1.6.0, PRD |
| analyzer.growth | Growth page. Browser equivalent in `analyzer.followers`: new and lost followers between scans, and Followers and Following charts across up to 200 scans in the dashboard's Your history | v1.6.0, PRD |
| watchlist.alerts | Watchlist alerts when a profile changes, including bio, pronouns, contact. Browser equivalent in `watchlist.alerts` (Watchlist) | v1.4.5, v1.5.0, PRD |
| watchlist.notes | Watchlist notes with song and clip time. Partial in `profile.notes`: a private text note per profile (any profile, watched or not); songs and clip times not offered | v1.6.0 |

### Navigation, appearance and interface

| ID | Behavior | Source |
| --- | --- | --- |
| nav.tab-order | Tab reordering, custom tab order, custom tabs. **Partial in `nav.simplify`** ("Sidebar order"): four orders that move Messages, Notifications, Profile or Reels and Explore to the top; free drag reordering and custom tabs are not offered. Fixture-tested | v0, v1.3.2, v1.5.0, PRD |
| nav.hide-tabs | Hide Feed, Explore, Reels, Create and Messages tabs. Reels, Explore and Create implemented in `nav.simplify`; Feed and Search only through Messages-only mode; hiding Messages not offered (it is the remaining way in) | v0, v1.2.0, PRD |
| nav.launch-tab | Choose the launch tab. Browser equivalent in `nav.launch-tab` (Start page) | v1.2.0 |
| theme.oled | OLED dark with Full OLED (assessed above) | v1.2.2, v1.3.0, PRD |
| theme.light-dark | Light and Dark choices of the theme picker. Browser equivalent: Instagram Web's own Switch appearance setting; TheGram adds nothing | v1.3.0, PRD |
| theme.force | Force the chosen theme regardless of Instagram's setting. Feasibility unassessed: needs a live check of how Instagram Web applies its dark mode | v1.2.2, v1.3.0 |
| theme.keyboard | Keyboard theme picker and OLED keyboard. Unavailable on Instagram Web: the device keyboard is not part of the page | v1.2.2, v1.3.0 |
| theme.colors | Theme colors for the app, tabs and profiles; tab bar color and opacity; keyboard color. **Partial in `theme.accent`** (Accent color): seven colors for Instagram's buttons, links and badges; tab bar opacity and keyboard colors not offered (the keyboard is not part of the page) | v1.6.0, PRD |
| theme.fonts | Import and download fonts, custom fonts for post and reel text, emoji fonts. Partial in `theme.fonts` (Instagram font): five installed font stacks for Instagram's text; importing fonts and emoji fonts not offered | v1.4.0, v1.4.5, v1.5.0, v1.6.0, PRD |
| theme.icons | Custom tab icons, custom button icons, action-button icon pickers. **Partial in `theme.accent`** ("Tint the sidebar icons"): sidebar icons in the accent color; replacing icons is not offered | v1.3.0, v1.3.3, v1.6.0, PRD |
| theme.live-previews | Live previews for story and chat buttons. **Implemented in the dashboard** (2026-12-09): live previews beside Copy clean link, Accent color, Instagram font, Exact dates and Chat backgrounds follow each choice at once. Fixture-tested (`tests/live-previews.test.ts`) | v1.6.0, PRD |
| ui.post-reel-buttons | Reorderable and hideable Post/Reel buttons. **Partial in `nav.simplify`:** Repost, Save and Share can each be hidden; reordering is not offered. fixture-tested 2026-12-09 | v1.4.0, PRD |
| ui.custom-date-format | Custom date formats. Browser equivalent in `ui.custom-date-format` (Exact dates): four formats, recent ages optional | v1.2.0 |
| notif.history | Searchable notification history. **Browser equivalent in `notif.history`** (opt-in): notifications shown in Instagram's panel are kept per account, up to 500, and searchable in Your history. fixture-tested 2026-12-09 | v1.4.5, PRD |

### Confirmations

| ID | Behavior | Source |
| --- | --- | --- |
| confirm.like | Confirm likes. Implemented in `confirm.actions` | v0, PRD |
| confirm.reel-like | Confirm reel likes. Implemented in `confirm.actions` | v0 |
| confirm.follow | Confirm follows. Implemented in `confirm.actions` | v0, PRD |
| confirm.unfollow | Confirm unfollows (upstream known issue on Instagram 446+). Implemented in `confirm.actions` | v1.2.0, PRD |
| confirm.repost | Confirm reposts. Implemented in `confirm.actions` | v0, PRD |
| confirm.call | Confirm calls. Implemented in `confirm.actions` | v0, PRD |
| confirm.voice-message | Confirm voice messages. **Implemented in `confirm.actions`** ("Confirm voice messages", opt-in): asks before the microphone button in a chat starts a recording. The button's label ("Voice Clip") is modeled; fixture-tested | v0, PRD |
| confirm.follow-request-accept | Confirm follow-request accepts. Implemented in `confirm.actions` (opt-in) | v0 |
| confirm.comment | Confirm comments. Implemented in `confirm.actions` | v0, PRD |
| confirm.story-like | Confirm story likes. Implemented in `confirm.actions` | v1.2.2 |
| confirm.emoji-reaction | Confirm emoji reactions and reactions before sending. **Not assessed, needs a live look** at the web reaction tray in chats and the quick reactions in stories | v1.2.2, v1.4.0, PRD |

### Privacy and security

| ID | Behavior | Source |
| --- | --- | --- |
| privacy.block-lists | Per-chat and per-story block lists, exclusion by username, per-account lists. **Partial in `privacy.ghost-mode`** ("Let chosen people see me"): two lists per settings profile, "Accounts that see my story views" and "Chats that get read receipts" (one-to-one chats, by the other person's username); group chats and per-story lists are not offered. fixture-tested 2026-12-09 | v1.1.5.1, v1.2.2, v1.3.0, PRD |
| privacy.app-lock | App-wide passcode lock; locks on stories archive, notifications and follow requests. Browser equivalent in `privacy.app-lock`: one lock over Instagram tabs and every TheGram page; separate locks per surface are not offered | v1.3.0, v1.6.0, PRD |
| privacy.hidden-chats | Hidden chats and their management. **Browser equivalent in `dm.chat-tools`** ("Hidden chats"): hide a chat from its own button, a line in the inbox shows them for the visit, per account. Only this browser hides them (COMPATIBILITY.md). fixture-tested 2026-12-09 | v1.3.0, v1.3.3, PRD |

### Advanced, settings and maintenance

| ID | Behavior | Source |
| --- | --- | --- |
| core.kill-switch | Global extension kill switch (assessed above) | PRD |
| adv.per-option-kill-switch | Kill switch for every option. **Implemented:** every feature and every option has its own switch, beside the global pause switch (`core.kill-switch`) | v1.3.2, PRD |
| adv.settings-backup | Settings export and import, merging backups, password-protected backups. Implemented (assessed above) | v1.1.5.1, v1.3.2, v1.3.3, PRD |
| adv.setting-profiles | Setting profiles with account links (assessed above); colors and icons not started | v1.4.0, PRD |
| core.account-isolation | Per-account configuration and account detection (assessed above) | PRD |
| adv.typo-search | Typo-tolerant settings search. **Implemented:** typo-tolerant search in the popup and dashboard (`src/core/search.ts`, `tests/search.test.ts`, UI audit search checks) | v1.5.0, PRD |
| adv.api-pacing | API pacing settings, fewer requests with rate-limit backoff, slow-down status page. **Partial:** TheGram's own requests (downloads, profile menu) are made only on clicks, cached, one in flight per item, and pause for 30 s doubling to 15 min after a 429 (`src/instagram/media-api.ts`); there is no pacing settings page | v1.4.5, v1.5.0, v1.6.0, PRD |
| adv.storage-page | Unified storage page. **Partial:** the dashboard's "Your history" shows and clears per-account data (visits, Reels usage, downloads); settings data is under Profiles and accounts | v1.6.0, PRD |
| adv.logs | File logging, crash logging, logs from other accounts. Browser equivalent in `adv.diagnostics`: a content-free report from open Instagram tabs, copied or saved on request; nothing is logged to disk | v1.3.2, v1.4.5, v1.5.1, PRD |
| adv.experimental | Experimental features menu, feature flags with bulk toggling, sorting and presets. Presets and bulk changes: browser equivalent in `core.quick-access`; Instagram's internal feature flags are app-only (see `adv.mobileconfig`) | v1.2.2, v1.5.1, v1.6.0, PRD |
| adv.localization | Translation layer, languages, language switcher with import/export. **Partial, recorded in COMPATIBILITY.md ("Languages"):** TheGram's own text is English only; addresses and paths it relies on work in every Instagram language, but labels it matches (Sponsored, Follow, Requested and others in `src/instagram/selectors.ts`) are English, so those features need Instagram in English for now | v1.2.0, v1.2.2, v1.3.0, v1.5.0 |

## Dropped from the inventory (2026-12-08)

The inventory above had 322 rows before this cleanup and 202 after. Nothing here is lost: the rows keep their IDs, so references in COMPATIBILITY.md and the code still resolve. Moving a row here changes only where it is listed. Restore a row to its section if a live look shows it is worth building.

### Decided not to build (81)

Already classified as unavailable on Instagram Web, incompatible with security and privacy, native to Instagram Web, or not offered. The text is unchanged. [COMPATIBILITY.md](COMPATIBILITY.md) holds the limitations.

| ID | Behavior and classification | Source | Was listed under |
| --- | --- | --- | --- |
| feed.reels-in-place | Play feed reels in place. **Native on the web:** Instagram Web plays reels inside the feed | v1.4.0 | Feed, Explore and search |
| ui.context-actions | Context-aware action buttons with per-context default tap action. **Not offered:** app-specific tap behavior; TheGram's contextual buttons each have their own switch instead | v1.2.0 | Navigation, appearance and interface |
| profile.local-spoofs | Local-only fake stats, username, picture, post/view counts, bio, daily growth. **Not offered:** a convincing local fake works as a tool for misleading screenshots, and a labelled one serves no purpose (COMPATIBILITY.md, "Not offered") | v1.2.2, v1.4.0, v1.4.5, v1.5.0, v1.5.1, PRD | Profiles, analyzer and watchlist |
| dm.read-notification | Notify when someone reads your message. **Native on the web:** Instagram Web shows "Seen" under your last message; a system notification would need the notifications permission for little gain | v1.3.2 | Messages |
| dm.hide-friends-map | Hide the friends map. **Unavailable on Instagram Web:** the map is an app feature | v0 | Messages |
| dm.active-status-dot | Toggle active status from the inbox dot; temporarily go offline. **Native on the web:** Settings, "Show activity status"; going offline for a while has no web equivalent | v1.3.3, v1.6.0 | Messages |
| dm.notifications-per-chat | Notification controls per chat. **Native on the web:** each conversation's details offer Mute messages and Mute calls | v1.6.0, PRD | Messages |
| dm.unsent-indicator | Unsent-message indicator and pill. **Incompatible with security and privacy:** showing that someone unsent a message requires keeping a copy of what they removed, as with the unsend logs (COMPATIBILITY.md) | v1.1.5.1 | Messages |
| live.anonymous | Watch lives anonymously. **Unavailable on Instagram Web:** watching a live requires joining it, which Instagram reports to the host; holding that back stops the stream | v1.2.2 | Stories and notes |
| stories.backgrounds | Solid or gradient story backgrounds. **Unavailable on Instagram Web:** stories are not created in the desktop web app | v1.4.5, PRD | Stories and notes |
| nav.home-shortcut | Home shortcut button. **Native on the web:** Instagram Web's sidebar always holds Home (Messages-only mode, which hides it, has its own Open messages button) | v1.3.0 | Navigation, appearance and interface |
| links.open-in-app | Safari extension that opens instagram.com links in the app, with banner and auto-open. **Unavailable on Instagram Web:** a Safari extension that hands links to the iOS app; on the web the link already opens Instagram | v1.2.0, v1.4.5, v1.5.0 | Links and sharing
 |
| feed.refresh-controls | Feed refresh controls. **Unavailable on Instagram Web:** pull-to-refresh is an app gesture; the browser's reload is the web equivalent | v1.2.0 | Feed, Explore and search
 |
| comments.copy-text | Copy comment text. **Browser equivalent, native:** Instagram Web lets you select and copy comment text; TheGram adds nothing | v1.1.5.1 | Feed, Explore and search
 |
| media.copy-caption | Copy post captions. **Browser equivalent, native:** captions are selectable text on Instagram Web; TheGram adds nothing. Profile bios: `profile.tools` | v0 | Feed, Explore and search
 |
| filter.testflight-popup | Hide the TestFlight popup. **Unavailable on Instagram Web:** TestFlight is iOS beta distribution; the web has no such popup | v1.3.0 | Content filtering
 |
| reels.playback-sync | Playback toggle kept in sync while holding or zooming. **Unavailable on Instagram Web:** concerns the app's hold and pinch-zoom gestures | v1.1.4 | Reels
 |
| reels.confirm-refresh | Confirmation before refresh. **Unavailable on Instagram Web:** pull-to-refresh is an app gesture; on the web refresh is the browser's reload | v0 | Reels
 |
| reels.tab-refresh | Reels-tab refresh behavior. **Unavailable on Instagram Web:** app tab-bar refresh behavior | v1.2.0 | Reels
 |
| reels.swipe-left-profile | Swipe a reel left to open the profile. **Unavailable on Instagram Web:** touch swipe gesture; on the web the author name links to the profile | v1.3.0 | Reels
 |
| reels.unlock-password | Unlock password-locked reels. **Incompatible with security and privacy:** opens content its owner locked behind a password (CLAUDE.md: respect content access restrictions) | v1.1.5.1 | Reels
 |
| dl.long-press | Download by long-press, with finger count and hold duration. **Unavailable on Instagram Web:** touch gesture with finger count; the download buttons of `dl.posts` and `stories.tools` replace it | v0, v1.1.4 | Downloads and media
 |
| dl.destination | Save via share sheet or straight to the photo library. **Unavailable on Instagram Web:** the iOS share sheet and photo library; browsers save to the downloads folder | v1.1.4 | Downloads and media
 |
| dl.hd-encoding | Advanced HD encoding panel. **Unavailable on Instagram Web:** TheGram saves Instagram's files as served and does not re-encode video | v1.3.0 | Downloads and media
 |
| dl.raw-photo | Raw photo quality option. **Unavailable on Instagram Web:** Instagram Web is not served raw photo files; `dl.posts` saves the largest version offered | v1.2.2 | Downloads and media
 |
| media.landscape-expanded | Landscape for expanded media. **Unavailable on Instagram Web:** device orientation; the browser window decides the layout | v1.5.1 | Downloads and media
 |
| gallery.open-from-dm-tab | Hold the DM tab to open the gallery. **Unavailable on Instagram Web:** app tab-bar hold gesture | v1.3.0 | Gallery
 |
| gallery.live-text | Live Text in the viewer. **Unavailable on Instagram Web:** iOS Live Text | v1.6.0 | Gallery
 |
| stories.mute-toggle | Story mute toggle. **Browser equivalent, native:** the web story viewer has its own mute button; `reels.video-controls` can also start every video muted | v1.1.5.1 | Stories and notes
 |
| stories.poll-answers-early | See poll/slider/quiz answers early. **Incompatible with security and privacy:** shows results Instagram withholds until you answer (respect content access restrictions) | v1.2.2 | Stories and notes
 |
| stories.viewers-answers | See viewers' poll/quiz/slider answers. **Incompatible with security and privacy:** reveals other viewers' answers beyond what Instagram shows the account | v1.6.0 | Stories and notes
 |
| stories.reveal-bypass | Bypass the Reveal sticker blur. **Incompatible with security and privacy:** removes a blur the owner set so viewers must reply first (respect content access restrictions) | v1.3.0 | Stories and notes
 |
| stories.refresh-tray-only | Refresh only the stories tray. **Unavailable on Instagram Web:** app pull-to-refresh behavior | v1.3.3 | Stories and notes
 |
| stories.hold-jump-person | Hold previous/next to jump between people. **Unavailable on Instagram Web:** touch hold gesture; the web viewer's previous and next arrows are native | v1.6.0, PRD | Stories and notes
 |
| stories.meta-glasses-tools | Meta glasses editing tools. **Unavailable on Instagram Web:** Meta glasses editing is an app feature | v1.6.0 | Stories and notes
 |
| stories.swipe-down-close | Swipe down to close the viewer. **Unavailable on Instagram Web:** touch gesture; Escape and the close button close the web viewer natively | v1.2.2 | Stories and notes
 |
| instants.disable-creation | Turn off Instant creation. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v0 | Stories and notes
 |
| instants.send-from-album | Send Instants from the album, including gallery videos. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v1.3.0, v1.3.3 | Stories and notes
 |
| instants.action-button | Instants action button. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v1.3.0 | Stories and notes
 |
| instants.allow-screenshots | Screenshots allowed on Instants. **Unavailable on Instagram Web:** Instants exist only in the mobile app. Would also be incompatible with security and privacy: defeats the sender's screenshot expectation | v1.3.0 | Stories and notes
 |
| instants.auto-save | Auto-save every Instant you view. **Unavailable on Instagram Web:** Instants exist only in the mobile app. Saving ephemeral media automatically would also be incompatible with disappearing media expectations | v1.3.2 | Stories and notes
 |
| instants.download-video | Video Instant downloads. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v1.3.3 | Stories and notes
 |
| instants.keep-unseen | Keep Instants unseen. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v1.4.5 | Stories and notes
 |
| instants.exact-capture | Exact photo capture with video preview before sending. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v1.6.0 | Stories and notes
 |
| instants.exclude-manual-seen | Exclude people from manual seen. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v1.6.0 | Stories and notes
 |
| dm.keep-deleted | Keep deleted messages, unsend log grouped by chat. **Incompatible with security and privacy:** keeps messages their senders unsent (disappearing media and unsend expectations); see COMPATIBILITY.md, "Disappearing and view-once media" | v0, v1.3.0, v1.3.2 | Messages
 |
| dm.log-exclusions | Exclude chats from the log. **Incompatible with security and privacy:** only meaningful with `dm.keep-deleted`, which is not offered | v1.3.2 | Messages
 |
| dm.background-unsend | Catch unsends in the background. **Incompatible with security and privacy:** part of keeping unsent messages, as `dm.keep-deleted` | v1.3.2 | Messages
 |
| dm.unlimited-replays | Unlimited replays of direct stories. **Incompatible with security and privacy:** defeats the replay limit of direct stories, like view-once (`dm.view-once-limits`) | v0 | Messages
 |
| dm.view-once-limits | Remove view-once limits. **Incompatible with security and privacy:** CLAUDE.md requires respecting "disappearing media expectations"; see COMPATIBILITY.md, "Disappearing and view-once media" | v0 | Messages
 |
| dm.no-screenshot-detection | No screenshot detection. **Unavailable on Instagram Web:** Instagram Web has no screenshot detection to turn off; browsers do not report screenshots to pages | v0 | Messages
 |
| dm.catch-disappearing-closed | Catch disappearing DM media while Instagram is closed. **Incompatible with security and privacy** (disappearing media expectations) | v1.4.0 | Messages
 |
| dm.keep-disappearing | Keep disappearing messages. **Incompatible with security and privacy** (disappearing media expectations) | v1.6.0 | Messages
 |
| dm.screenshot-disappearing | Screenshots on disappearing media. **Incompatible with security and privacy** (defeats the sender's screenshot notice) | v1.6.0 | Messages
 |
| dm.blocked-composer-bypass | Bypass the blocked-composer banner. **Incompatible with security and privacy:** works around a restriction Instagram places on a conversation (respect account authorization) | v1.3.2 | Messages
 |
| dm.call-recording | Call recording and bulk actions. **Incompatible with security and privacy:** records other people without their knowledge; web calls also run in a separate window TheGram does not control | v1.3.3, v1.4.0 | Messages
 |
| analyzer.follow-actions | Follow/unfollow and batch unfollow in the Analyzer. Not offered: TheGram only reads; each result links to the profile, where Instagram's own Follow button is | v1.3.0 | Profiles, analyzer and watchlist
 |
| analyzer.remove-nonfollowers | Bulk removal of non-followers. Not offered: bulk actions on the account are automation (see `analyzer.follow-actions`) | v1.3.2, PRD | Profiles, analyzer and watchlist
 |
| nav.tab-swipe | Tab swipe behavior. **Unavailable on Instagram Web:** app tab-bar swipe gesture | v0 | Navigation, appearance and interface
 |
| nav.hold-tab-shortcut | Hold a tab to open an extension screen. Browser equivalent of the shortcut: `nav.instagram-menu` ("TheGram settings" in Instagram's More menu). **Unavailable on Instagram Web:** app tab-bar hold gesture; the TheGram popup and in-page ghost button are the web shortcuts | v1.4.0 | Navigation, appearance and interface
 |
| nav.block-camera-swipe | Block the right swipe that opens the camera. **Unavailable on Instagram Web:** Instagram Web has no camera swipe | v1.4.0 | Navigation, appearance and interface
 |
| ui.disable-haptics | Turn off haptics. **Unavailable on Instagram Web:** no haptics on desktop browsers | v1.2.0 | Navigation, appearance and interface
 |
| ui.app-icons | Teen app icons, older app icons. **Unavailable on Instagram Web:** home-screen app icons | v0, v1.3.0 | Navigation, appearance and interface
 |
| ui.native-color-picker | Native color picker. **Unavailable on Instagram Web:** iOS color picker integration | v0 | Navigation, appearance and interface
 |
| ui.liquid-glass | Liquid glass buttons, tab bar modes, force off, iOS 26 tab bar, progressive blur. **Unavailable on Instagram Web:** iOS 26 system styling | v0, v1.3.0, v1.3.2, v1.5.1 | Navigation, appearance and interface
 |
| ui.os-notification-mirror | Mirror toasts to system notifications. **Unavailable on Instagram Web:** mirrors app toasts to iOS notifications; would need the notifications permission for a small gain | v1.3.2 | Navigation, appearance and interface
 |
| notif.custom-sounds | Custom notification sounds. **Unavailable on Instagram Web:** notification sounds on the web are set by the operating system and browser | v1.4.5 | Navigation, appearance and interface
 |
| confirm.instants | Confirm Instants reactions, captures and switches. **Unavailable on Instagram Web:** Instants exist only in the mobile app | v1.3.0 | Confirmations
 |
| privacy.switcher-shroud | Shroud over the app-switcher snapshot. **Unavailable on Instagram Web:** the iOS app-switcher snapshot; browsers do not expose one to extensions | v1.3.0 | Privacy and security
 |
| privacy.hide-ui-capture | Hide the UI during screenshots or recording. **Unavailable on Instagram Web:** pages cannot detect screenshots or screen recording | v1.2.2 | Privacy and security
 |
| privacy.encrypt-saved | On-device encryption of saved content with hidden filenames. **Unavailable on Instagram Web:** downloads are written by the browser into your downloads folder; TheGram keeps no copy of saved media to encrypt | v1.6.0, PRD | Privacy and security
 |
| privacy.fake-location | Fake location app-wide with presets. **Unavailable on Instagram Web:** device location spoofing; Instagram Web asks the browser for location only with permission, which the browser already controls | v1.2.0 | Privacy and security
 |
| privacy.id-masking | Device, vendor and machine ID masking. **Unavailable on Instagram Web:** device, vendor and machine IDs are iOS identifiers that browsers do not give pages | v1.3.2, v1.3.3, v1.4.0 | Privacy and security
 |
| adv.cache-clear | Cache clearing, auto-clear interval, clear on launch. **Unavailable on Instagram Web:** the app's media cache; the browser's own "clear site data" covers instagram.com | v0, v1.2.2, v1.4.0, PRD | Advanced, settings and maintenance
 |
| adv.mobileconfig | Browser for Instagram's internal settings with names, notes and overrides. **Unavailable on Instagram Web:** the app's internal configuration (MobileConfig) is not part of Instagram Web | v1.4.0, v1.4.5, v1.5.1 | Advanced, settings and maintenance
 |
| adv.files-browser | Browser for Instagram's own files. **Unavailable on Instagram Web:** the app's sandbox files; a web page has none | v1.6.0 | Advanced, settings and maintenance
 |
| adv.notification-check | Notification delivery check. **Unavailable on Instagram Web:** iOS push notification delivery | v1.6.0 | Advanced, settings and maintenance
 |
| adv.account-limit-bypass | Account limit bypass. **Incompatible with security and privacy:** circumvents a limit Instagram sets on accounts (respect account authorization) | v1.6.0 | Advanced, settings and maintenance
 |
| adv.shortcuts | Shortcuts automation and copyable Shortcuts links from settings switches. **Unavailable on Instagram Web:** iOS Shortcuts automation | v1.5.0, v1.6.0 | Advanced, settings and maintenance
 |
| adv.update-checker | Built-in update checker, About page, release notes popup. **Browser equivalent, native:** browser extension stores update TheGram automatically; the dashboard's About section shows the version | v1.2.2, v1.4.0, PRD | Advanced, settings and maintenance
 |
| adv.instagram-language | Change Instagram's language. **Browser equivalent, native:** Instagram Web's own language setting; TheGram adds nothing | v1.3.3 | Advanced, settings and maintenance
 |

### Dropped as low value, duplicate or unrealistic (50)

Cut on the owner's request. None is an implemented row, and none is a PRD scope item that lacks another row covering it.

| ID | Behavior | Source | Reason | Was listed under |
| --- | --- | --- | --- | --- |
| links.tappable-text | Links, emails and phone numbers in captions, comments and bios become tappable with copy/share options | v1.4.5 | Instagram Web already turns links in captions and bios into links | Links and sharing
 |
| links.private-long-links | Long links to a private account's post open the original post | v1.5.0 | Depends on content access the user does not have; no realistic web equivalent | Links and sharing
 |
| feed.hide-facebook-cards | Hide Facebook cards | v1.4.5 | Not known to appear on Instagram Web | Feed, Explore and search
 |
| explore.stat-pills | Stat pills in Search and Explore | v1.3.3 | Cosmetic overlay; low value | Feed, Explore and search
 |
| comments.media-menu | Long-press on GIF/image comments: download, copy link, expand | v1.3.0 | Touch long-press menu; GIF downloads are covered by `comments.download-gif` | Feed, Explore and search
 |
| comments.giphy-gifs | Custom GIFs in comments from a Giphy link | v1.3.0 | Needs the comment composer to accept external media; fragile | Feed, Explore and search
 |
| comments.hide-emoji-bar | Hide the emoji bar in comments | v1.6.0 | Cosmetic; low value | Feed, Explore and search
 |
| filter.made-with-edits | Hide "Made with Edits" pills | v1.3.0 | Cosmetic pill; low value | Content filtering
 |
| filter.plus-upsells | Hide Plus upsells | v1.5.0 | Needs a live look and is niche; revisit if it shows up on the web | Content filtering
 |
| reels.tap-controls | Custom tap controls | v0, PRD | Touch tap gestures; the web has click and keyboard controls | Reels
 |
| reels.disappearing-mode | "Disappearing mode" (audit wording is ambiguous; check the v1.2.0 release page) | v1.2.0 | The audit wording is ambiguous and nothing identifies the behavior | Reels
 |
| dl.music-picker-audio | Download audio from any music picker | v1.4.0 | Music picker is a creation surface; `dl.audio-only` covers reels | Downloads and media
 |
| dl.photo-with-music | Save photo posts with their music | v1.3.2 | Merged into `dl.hd` and `dl.posts`; low value alone | Downloads and media
 |
| dl.photo-story-no-music | Save photo stories without music | v1.3.3 | Niche; low value | Downloads and media
 |
| dl.upgrade-hd | Upgrade saved items to HD | v1.5.0 | Re-fetching saved items breaks the bounded-request goal; `dl.hd` covers new saves | Downloads and media
 |
| media.long-video-controls | Action button and playback panel for long videos | v1.5.1 | Merged into `reels.video-controls` | Downloads and media
 |
| media.repost | Repost | v1.2.0 | Instagram has its own repost control; `confirm.repost` already guards it | Downloads and media
 |
| gallery.pick-repost-edit | Pick, repost and edit gallery media inside Instagram | v1.4.5 | Needs Instagram's composer; fragile and out of scope | Gallery
 |
| gallery.flag-deleted | Flag saved items deleted on Instagram | v1.5.0 | Needs a request per saved item to check; violates bounded-request goals | Gallery
 |
| gallery.speed-steps | Speed steps of 0.05×. Not started: TheGram's video speed offers 0.5×–2× in five steps (`reels.playback-speed`) | v1.6.0 | Finer speed steps add clutter; five steps are enough | Gallery
 |
| stories.mention-hold-menu | Hold a mention to open profile or picture, or copy username, link, name or ID | v1.6.0 | Touch long-press menu; covered by `stories.view-mentions` | Stories and notes
 |
| stories.legacy-quiz | Legacy Quiz sticker | v1.2.2 | Story creation sticker; not a browsing control | Stories and notes
 |
| stories.video-photo-sticker | Video in the photo sticker | v1.3.0 | Story creation sticker; not a browsing control | Stories and notes
 |
| stories.sticker-colors | Custom colors for music, lyric and other stickers | v1.3.0, v1.3.2 | Story creation styling; not a browsing control | Stories and notes
 |
| stories.draggable-buttons | Draggable story buttons | v1.3.3, PRD | Layout gimmick; contextual controls already sit beside the story | Stories and notes
 |
| stories.split-long-videos | Split long story videos | v1.5.1 | Story creation tool; not a browsing control | Stories and notes
 |
| notes.themes | Note themes, including custom ones | v0, v1.3.0 | Cosmetic; low value | Stories and notes
 |
| dm.seen-button-menus | Long-press menus on DM and story seen buttons; hold the eye button to mark seen | v1.1.5.1, v1.4.0 | Describes the app's seen buttons, which the web does not have | Messages
 |
| dm.hide-seen-buttons | Hide the seen buttons | v1.3.2 | Describes the app's seen buttons, which the web does not have | Messages
 |
| dm.voice-send | Send audio as a voice message with trimming; upload audio from the gallery | v1.1.5.1, v1.3.0 | Needs audio upload into the message composer; fragile and low value | Messages
 |
| dm.full-last-active | Full last-active dates | v1.2.0 | Cosmetic; low value | Messages
 |
| dm.send-files | Send files (experimental) | v1.2.0 | Instagram Web's message box already has a file picker | Messages
 |
| dm.silence-calls | Silence calls without declining | v1.3.0 | Web calls have no reliable hook; `dm.hide-call-buttons` covers the need | Messages
 |
| dm.activity-log | Activity log of reads and online status, activity status timing | v1.3.3, v1.6.0 | Logs other people's presence and reads; low value and privacy-hostile | Messages
 |
| dm.bulk-unsend | Bulk unsend | v1.6.0 | Bulk actions on the account are automation (same reasoning as `analyzer.follow-actions`) | Messages
 |
| profile.all-pictures | Browse every profile picture an account has used | v1.4.5 | No web endpoint lists an account's earlier pictures | Profiles, analyzer and watchlist
 |
| profile.bulk-approve | Bulk approval of follow requests | v1.5.0, PRD | Bulk actions on the account are automation (same reasoning as `analyzer.follow-actions`); Instagram approves requests one by one | Profiles, analyzer and watchlist
 |
| profile.clone | Profile cloning | v1.5.0 | Copying another account's look has no legitimate use and invites impersonation | Profiles, analyzer and watchlist
 |
| watchlist.hd-save | HD saving in Watchlist | v1.5.0 | Saving on change is automatic downloading in the background; low value | Profiles, analyzer and watchlist
 |
| theme.oled-chat | OLED chat theme as its own switch. Partly covered by `theme.oled` where Messages uses the same variables (unverified live); not separately configurable | v1.2.2 | Duplicate: `theme.oled` already covers Messages where it uses the same variables | Navigation, appearance and interface
 |
| theme.settings-pages | Themes on Instagram's settings pages | v1.6.0 | Cosmetic; low value | Navigation, appearance and interface
 |
| ui.notification-pill | Universal notification pill replacing toasts | v1.3.0 | Replaces app toasts; the web has no equivalent surface to replace | Navigation, appearance and interface
 |
| ui.in-app-banners | In-app banners | v1.3.3 | TheGram messages already appear in its own popup and dashboard | Navigation, appearance and interface
 |
| ui.overlay-editor | Resize-capable overlay editor | v1.5.0, PRD | Large editor for little value; `profile.grid-overlays` has plain options | Navigation, appearance and interface
 |
| ui.old-logo | Restore the old Instagram logo | v1.4.0 | Cosmetic nostalgia; no real use | Navigation, appearance and interface
 |
| ui.plus-menu | Instagram Plus menu | v1.3.3 | Instagram's paid-tier menu; not meaningful on the web | Navigation, appearance and interface
 |
| confirm.shh-mode | Confirm shh mode | v0 | Low-stakes action; confirmations kept for consequential actions only | Confirmations
 |
| confirm.dm-theme | Confirm DM theme changes | v0 | Low-stakes action; confirmations kept for consequential actions only | Confirmations
 |
| confirm.sticker-tap | Confirm sticker taps | v0 | Low-stakes action; confirmations kept for consequential actions only | Confirmations
 |
| confirm.note-like | Confirm note likes | v1.3.0 | Low-stakes action; confirmations kept for consequential actions only | Confirmations
 |

### Not product behaviors

| Item | Source | Reason |
| --- | --- | --- |
| Built-in sideload patch | v1.1.4 | iOS distribution mechanism |
| Dylib build mode for Feather | v1.1.4 | iOS build mechanism |
| Support for specific Instagram iOS builds (450–456) | v1.5.0, v1.5.1, v1.6.0 | App version compatibility, not a behavior |
