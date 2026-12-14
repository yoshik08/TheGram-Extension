# TheGram progress

## Last verified state (2026-12-11, version 0.1.0)

- **1.0.4, chat backgrounds fixed (2026-12-14, owner's report "themes not working" with a screenshot).** Dusk was marked current and the chat stayed black: every sampled pixel of the conversation was `rgb(0, 0, 0)`. Cause: the background was set on `main`, and Instagram's own opaque layers covered it. The old smoke step passed anyway, because it read only `main`'s color, with Pure black. Fix: the background goes on the conversation's pane (`conversationPane`, `src/instagram/direct.ts`). The large, dark, opaque layers over the messages, found by hit-testing three points (`CHAT_PANE`), are made see-through, for a bounded number of page changes. The presets now show a visible tint. Nothing is drawn while Instagram is light, and the menu says so. Typecheck clean, 836 tests, both packages, lint 0 errors. Chrome smoke (cloud container): 102 of 102. On the old code the new step fails, so it reproduces the bug. Not run: Firefox smoke and UI audit. **Next:** the live check in TESTING.md, "Chat backgrounds fix for 1.0.4", in Chrome, then Firefox. After that, the 1.0.3 item below (suggested posts under "Suggested Posts").

- **1.0.3, the feed fix found live (2026-12-14, owner's report: the feed still "moves the posts by itself").** Measured in the owner's Chrome: Instagram's Home feed is a virtual list that stores each post's size as the distance to the next post's top. Clean feed's `display: none` posts report the top of the screen, so the stored sizes were wrong (1691 px, -468 px), and the feed jumped, went blank or stopped. Hidden feed items now stay in place with no height (TESTING.md, "Feed fix for 1.0.3"). Live in Chrome on the 1.0.3 build itself (reloaded with real input): sizes right, never blank, nothing moves on its own. The end-of-feed note now waits while Instagram's spinner shows, because live it had flashed during a slow fetch. 829 tests. Live in Firefox 162 too (temporary add-on, real wheel input): sizes right, never blank, no on-screen shift over 5,731 frames. Smoke 200 of 200 plus 3 known not-verifiable. **Next:** posts under Instagram's "Suggested Posts" heading have no per-post label and stay visible with "Hide suggested posts" on (found live in Firefox). Recognize that section, then live-check it. The 1.0.2 note below about the end of the feed still applies, and its nudge is not yet verified live.

- **1.0.2, the feed fixes (2026-12-13, owner's report and screenshot).** (1) The feed jumped up and down: Clean feed hid sponsored and suggested posts 60 ms after Instagram drew them. They are now hidden in the mutation callback, before paint (`DomWatcher` immediate subscriptions). (2) After a long scroll nothing new appeared: past the followed accounts' posts Instagram sends only suggested posts, all hidden, so the feed stopped growing. Clean feed now dispatches a bounded `scroll` nudge (at most 4 in a row), then shows an end-of-feed note with "Show suggested posts" (new option `cleanFeed.endNote`). Results in TESTING.md, "Feed fixes for 1.0.2". **Next:** the live check named there, in both browsers. The rest of the HANDOFF list below is unchanged.

- **Rename broke stored data (2026-12-12, owner's report: the right passcode was refused).** The rename commit `24033e7` changed three strings that stored data depends on. (1) The sealed check text, so every app lock and protected Gallery collection made before it refused the right passcode. (2) The Gallery's IndexedDB name, so the Gallery opened empty. (3) The settings backup format, so older backup files were rejected. Fixed: the old check text and the old backup format are accepted again. The Gallery is back on `instahost-gallery`, and anything saved under `thegram-gallery` is merged in once, then that database is deleted. Regression tests in `tests/gallery-store.test.ts` and `tests/backup.test.ts`. Typecheck clean, 819 of 819 tests, both builds. Live re-check pending: the owner reloads the build and unlocks with their existing passcode. The Gallery merge (`mergeStrayDatabase`) has no automated test. Rule for later renames: storage keys, IndexedDB names, sealed constants and file format names are persistent identifiers and are never renamed.

- **HANDOFF (2026-12-11, session stopped at the owner's request).** Cloud review fixes are committed (TESTING.md, "Cloud review…"): typecheck clean, 817 of 817 tests. **Not yet run on them:** `npm run package`, `npm run lint:firefox`, `npm run screenshots` (now with `protocolTimeout`), smoke from the zips, `npm run ui-audit`; the last full pass of those was on `9602f94`. **What is left, in order:**
  1. Re-run the checks above (headless, low priority) and record them in TESTING.md.
  2. Live re-check in Firefox (the owner's Firefox has TheGram as a temporary add-on loaded from `.output/firefox-mv3`; press Reload on about:debugging after `npm run build:firefox`; it is gone after a Firefox restart): a post page and a post dialog show Download and Copy link and both act on the right post; a story shows no such buttons; the welcome's Skip.
  3. Live re-check in Chrome (reload the unpacked build on chrome://extensions): the post-page buttons, the chat bar fix from `35277e4`, PRD 1 and 2 (clean profile, keyboard change, restart).
  4. Owner decisions: the name "TheGram" (Meta's "no Insta in names" rule), a second Instagram account for PRD 4, AMO and Chrome Web Store accounts.
  5. Firefox restart persistence (PRD 2): needs a signed build (`npm run sign:firefox -- --unlisted`, keys in WEB_EXT_API_KEY/SECRET; the listed version then starts at 0.1.1).
  6. PRD 8, a live extended-browsing comparison, in both browsers.
  7. Submit following docs/store/SUBMIT.md.

- **Live Firefox round (2026-12-11, owner's PC, real input).** Firefox 162 with the store zip as a temporary add-on, on the owner's signed-in account. Passes: install and first-run welcome, PRD 1 (no TheGram errors in the Browser Console), PRD 2 effect by keyboard, PRD 3 (three rounds), PRD 5 (two reels, cancel, a photo), PRD 6, PRD 7, Ghost mode holding a story view, popup Copy clean link, focus rings, the dashboard at 700 px. **Four bugs found and fixed, each with a test:** photos saved as `.heic` while holding JPEG bytes (`extensionFor` follows `stp=dst-…`); no Download or Copy link on a post's own page or the post dialog, which have no `<article>` (`postBlockFor`); doubled stylesheets and Ghost button after Firefox re-injected the content script on an add-on reload (`src/core/leftovers.ts`); the dashboard left scrolled and focus on a hidden button after the welcome. 812 tests. Still open: Firefox restart persistence (signed build), PRD 4 and 8 in both browsers, PRD 1 and 2 live in Chrome, a Chrome re-check of the post-page fix. Test downloads left in `Downloads/TheGram/` (sillypufcat, collegelife, claudeai).

- **Store submission prepared (2026-12-11, owner's request "everything needed to push to the stores").** On HEAD after `35277e4`: typecheck clean, 802 of 802 tests, both packages built, `web-ext lint` 0 errors (1 known Android warning). Smoke from the store zips unpacked into new folders: Chrome 102 of 102, Firefox 98 of 98 plus the 3 known not-verifiable steps; UI audit 0 errors in both (Firefox focus and narrow layout not observable, as before). The AMO source archive was unpacked into an empty folder, `npm ci && npm run build:firefox` gave a Firefox build byte-identical to the package (31 of 31 files). New: the required Chrome 440×280 promo tile and the 1400×560 marquee, store screenshots regenerated from the current build with drawn icons in place of the fixture's empty placeholders (`npm run screenshots`, now with a bring-to-front retry after 2 timeouts in 4 runs), `npm run sign:firefox` (web-ext sign, listed or `--unlisted`, keys from the environment only) with `docs/store/amo-metadata.json` (summary, category, license, reviewer notes), and `docs/store/SUBMIT.md` (step-by-step for both stores). **Not done, owner only:** creating the store developer accounts, the Chrome fee, the submissions themselves, and the release gate in SUBMIT.md: every live check in Firefox, Firefox restart persistence (needs a signed build), PRD 4 (second account) and PRD 8 in both browsers. Open decision: the name "TheGram" against Meta's "no Insta in product names" brand rule.

- **Chat bar over the loading skeleton (2026-12-11, owner's screenshot).** Restarting Chrome straight into a chat put "Mark as read" and "Hide this chat" at the top of the page above Instagram's skeleton, because both fell back to the top of `main` while the chat header had not rendered. The place is now chosen in one function (`chatBarPlace`, `src/instagram/direct.ts`): the header's buttons, or the top of `main` only once the chat's message box exists; otherwise nothing until a later page change. Regression test in `tests/live-messages.test.ts`; the older chat fixtures in `tests/larger-features.test.ts`, the smoke and the UI audit now include the message box a real chat has. Typecheck clean, 802 of 802 tests, smoke with no failures in Chrome or Firefox, UI audit 0 issues on the chat in both. Live re-check pending: restart into a chat and confirm the bar appears only in the header.

- **Settings reorganized, first run, and a live Chrome round with real input (2026-12-10/11, owner away and consenting).** The dashboard is now pages grouped by where features act, with option groups, per-section counts, a welcome with four starting points, a Keyboard shortcuts card and "Turn on …" links (ARCHITECTURE.md, "Dashboard pages and first run"). Live in Chrome, driven with real mouse and keys: PRD 5, 6 and 7 pass; Reels auto-scroll, Notification history, pinned people and the Ghost button pass after fixes. Bugs found live and fixed, each with a test: Notification history fragments, Ghost button over Instagram's panels, controls on Explore previews, stale content scripts after a reload, WebSocket errors filed against TheGram, stretched dashboard pages, an unset pause shortcut nobody could see, a popup whose main buttons were below the fold, and search results that were dead ends. Chrome's Errors list for TheGram stayed empty after the fixes. Now: typecheck clean, 801 tests in 74 files, smoke Chrome 101 of 101 and Firefox 99 plus 3 not verifiable, UI audit 0 errors in both (with new per-page and stretched-layout checks). Next: everything live in Firefox; PRD 3, 4 and 8 live in Chrome; hidden chats and skip-sponsored live; then a release build.

- **Live Chrome round (2026-12-10).** The owner confirmed Ghost mode works as seen from another account. Reels rail placement and spacing pass; a real reel download passes (PRD check 5, download part). **Found and fixed:** Video speed, the seek bar and picture in picture were never clickable on Reels, feed videos or stories, because Instagram's tap-to-pause layer covered them; `videoAnchor` now places on-video controls in the highest same-size wrapper, and with that placement all three worked in the live page (TESTING.md, "Live, Chrome, 2026-12-10"). 780 tests pass. After the owner reloaded the extension the three controls passed with real clicks on Reels and were on top on feed videos and stories. The Share list shows display names only: hidden chats now match by title and pinned people by the name learned in their chat (fixed, fixture-tested). Clean feed passed on 23 live posts. Next: the owner runs the kill switch and a filter on and off from the popup (PRD checks 6 and 7) and turns on Notification history and Reels auto-scroll for a live look; download cancel and failure; a live look at pins (pin someone, open their chat, open Share); then everything in Firefox.

- **Re-test of the uncommitted page-cache and redesign tree (2026-12-10).** Three test bugs fixed (two media tests predating the `unavailable` error, one misplaced Watchlist test) and the Watchlist smoke step updated for the page cache (TESTING.md, "Re-run … 2026-12-10"). Now: typecheck clean, 773 of 773 tests, packages built, lint 0 errors, smoke Chrome 100 of 100 and Firefox 97 of 97 plus 1 info, UI audit 0 issues in both. Live in Chrome (same day): the page cache answered Save to Gallery (carousel and video) and Profile tools' profile picture with no media-info or `web_profile_info` request, and the saves completed (TESTING.md). Next: commit this tree; then live-check a Watchlist round for a profile not on the page, and the same flows in Firefox.
- PLANS.md **P4 done as far as possible without the owner's accounts** (2026-12-09): the store zips, unpacked into new folders and installed in clean profiles, pass the full smoke (Chrome 96 of 96, Firefox 93 of 93 plus 1 not verifiable); PRD checks 1 to 8 recorded per browser in TESTING.md; permissions reviewed (no change); PRIVACY.md, CHANGELOG.md, `docs/store/listing.md` and six store screenshots written. Blocked: the signed Firefox build (needs the owner's addons.mozilla.org account) and everything live (P5).
- PLANS.md **P1, P2 and P3 done** (2026-12-09): typecheck clean, 757 tests in 65 files pass, both packages build, `web-ext lint` 0 errors (1 known warning). Smoke in headless Chrome 156.0.8078.48: 100 of 100; Firefox 161.0.1: 97 of 97 plus 1 not verifiable (latest run, after four more steps for fixture-only features). UI audit: 0 errors in both. Perf: nodes and listeners flat from 20 to 80 rounds. Nothing new is verified on live Instagram.

Earlier state (2026-12-07 and 2026-12-08):

- Type check: pass
- Unit and fixture tests: 616/616 pass in 54 files (2026-12-08). Packages built; `web-ext lint` 0 errors (1 known warning). Smoke: Chrome 81/81, Firefox 78/78 + 1 not verifiable, with steps for every feature, Reel limits included. The new steps caught and fixed two real bugs: a stylesheet-order bug in Story tools and a hidden dialog layer in Follower analysis; UI audit 0 issues, after fixing a narrow-dashboard overflow caused by a long URL in a description.
- Chrome and Firefox MV3 builds and packages: built
- `web-ext lint`: 0 errors
- Installed-browser smoke test on synthetic pages:
  - Chrome 156.0.8078.48: 51/51 pass
  - Firefox 161.0.1: 48 pass, 1 not verifiable

- Synthetic performance with every feature on (2026-12-08): median round within a few ms of defaults; nodes, listeners and every feature's registered cleanups unchanged from 20 to 80 rounds; one unbounded set fixed in Video speed (TESTING.md).
- Synthetic performance (`npm run perf`, new 2026-12-08, Chrome): active TheGram adds about 5 ms script and about 16 ms median per round of 28 new posts and reels plus 3 navigations. Listeners, DOM nodes and heap do not grow with use (TESTING.md, "Performance (synthetic)").
- UI audit (`npm run ui-audit`, new): 0 issues in Chrome and Firefox on the popup, the dashboard (wide and narrow) and the in-page controls. Firefox focus styles and its narrow layout are not observable in the harness, and are listed as manual checks.

Details are in [TESTING.md](TESTING.md). Nothing has been verified on live instagram.com yet.

## Completed

- **Redesign: part of Instagram (2026-12-09, owner's request).** The neobrutalist look is gone from every surface. TheGram's own pages use Instagram's dark palette on true black, Instagram's blue as the one accent, Apple-clean grouped lists, iOS switches, Instagram's left-navigation pattern, and Attenly's faces (Geist for text, Archivo for titles) bundled in `public/fonts` (OFL), so text renders crisply instead of in a heavy system display face. Controls on instagram.com now use Instagram's own font and materials (secondary-button fill, `#262626` menus, soft banners). DESIGN.md replaced. Checks: 763 tests, smoke Chrome 100 of 100 and Firefox 97 of 97 plus 1 not verifiable (the design check now also proves the fonts load), UI audit 0 errors in both browsers. Not yet looked at on live Instagram after the redesign.
- **P5 started, and a UI/UX polish for production (2026-12-09, owner's request "everything").** Live Chrome check through Claude in Chrome on the owner's signed-in account: the feed, stories tray, OLED dark and profiles match the models; the Messages inbox and chat page did not, and were fixed and re-checked live (rows matched by title, chat bar in the chat header, "Audio Call", "Video Call" and "Post" labels). Ghost mode held read receipts when a chat was opened (the other side is not yet checked). Polish: one shared look for the controls TheGram adds to Instagram (`src/ui/inpage.ts`: pills, notes and one chat bar), the dashboard shows the real extension icon like the popup and Gallery, distinct navigation icons, drawn favorite stars instead of ☆/★ glyphs, the Gallery's disabled buttons drawn as outlines and a readable icon on its selected collection. 763 tests, smoke Chrome 100 of 100 and Firefox 97 of 97 plus 1 not verifiable, UI audit 0 errors. DESIGN.md still describes the look before the 2026-12-08 dashboard redesign; refreshing it (`/impeccable document`) is left to the owner.
- **Selector health for P5 (2026-12-09).** The Troubleshooting report now counts, per Instagram tab, how many elements match each selector and label TheGram relies on (numbers only). Running it on live pages is the fastest way to find which modeled selector is wrong without sharing account data (TESTING.md "Outstanding live checks", item 8).
- **Review of the day's code (2026-12-09), after P4.** Four bugs fixed, each with a regression test, then the full set re-run (756 tests, smoke Chrome 96 of 96 and Firefox 93 of 93 plus 1 not verifiable, UI audit 0 errors, lint 0 errors):
  - the other person in a chat could be read from the inbox column, its Notes or your own account, so a Ghost mode exception or a hidden chat's Share-list entry could name the wrong person (`threadPeer` now skips lists and your own account);
  - the Share list took a person's name for their username when the name was written in lower case (every username-like text in a row is now matched);
  - Notification history stored one notification twice when its Follow button changed to Following (buttons and ages are left out of the text);
  - "Keep my stories in the Gallery" asked Instagram for each own story even with Downloads off, when the save would be refused; and the Reels scroll lock also stopped scrolling in panels such as comments (a panel that scrolls on its own and holds no video keeps its wheel).
- **P2, tests that prove the features work (2026-12-09).** The 2026-12-08 gaps got tests (auto-scroll scroller path, seek bar pointer order, rail marking, Save to Gallery redirects, types and ranges), each confirmed by putting the old behavior back. 13 browser smoke steps were added (12 P1 features and options, plus Chat backgrounds, Reels auto-scroll with a real recorded clip, and the song pill), and 5 UI audit surfaces. `npm run perf` ran with 29 features on at 20 and 80 rounds. Fixture, smoke and live results are in separate tables in TESTING.md ("Results by layer, 2026-12-09").
- **P3, fixes from P2 (2026-12-09).** Triage:
  - Code bugs, fixed with a regression test each: Save to Gallery refused audio files, so the new audio-to-Gallery option would have failed (`src/core/gallery/save-media.ts`); the Follow requests log counted Instagram's Message button as "Following" (`FOLLOW_STATE`); Downloads and Copy clean link forced one layout per post while placing buttons (now read first, insert after; worst round 215–273 ms → 127–137 ms with defaults in the same run).
  - Wrong fixtures or harness, fixed: the dashboard palette smoke check (pre-AMOLED colors), the Save to Gallery smoke check (old file name and `redirect: 'error'`), the UI audit's profile page (wrong signed-in account), three new smoke steps (timing, viewport, isolated-world overrides).
  - Flaky tests: none found. Performance timings are noisy on a loaded machine and are recorded as such.
  - Parked for P5 (modeled, may be wrong live): see "Parked for the live look" below.
- **P1, code for everything left over (2026-12-09).** Counts from FEATURES.md's inventory after this work: 193 active rows; 164 implemented, partly implemented, browser equivalents or classified with a reason; 29 "not assessed, needs a live look" (PLANS.md 1b allows this for unknown markup; listed in TESTING.md "Outstanding live checks"); 131 rows under "Dropped" (11 added today with reasons: `nav.home-shortcut`, `stories.backgrounds`, `live.anonymous`, `dm.unsent-indicator`, `dm.notifications-per-chat`, `dm.active-status-dot`, `dm.hide-friends-map`, `dm.read-notification`, `profile.local-spoofs`, `ui.context-actions`, `feed.reels-in-place`).
  - 1b: Clean feed "Hide suggested reels" and "Hide posts marked as AI"; Fewer distractions "Hide who you know"; Simplify "Sidebar order"; Video controls keyboard shortcuts (K, M, J, L); Confirm voice messages; new feature Accent color (with sidebar icon tint); dashboard live previews (Accent color, font, dates, chat backgrounds); the reel audio button now offers Save to Gallery. Rows classified: `dl.hd` (largest version; DASH tracks not combined), `filter.suggested-cards` (covered), the rest "needs a live look".
  - 1c: Ghost mode keeps held-back signals and sends one on request ("Mark as seen" in Story tools, "Mark as read" in chats, "Mark a chat read when I reply"), exceptions per account ("Let chosen people see me"), local seen and read marks; Story tools "Move on after a like or reply" and "Keep my stories in the Gallery"; new features Chat tools (hidden chats, pinned people, folded reels, Notes row), Find in lists, Follow requests log (with the no-longer-pending note), Notification history (searchable in Your history); Simplify "Hide the Save button", "Hide the Share button", "Lock scrolling in Reels"; browser keyboard shortcuts (Alt+Shift+P pause, Alt+Shift+G Ghost mode, Open settings).
  - New tests: `tests/cheap-extensions.test.ts`, `tests/live-previews.test.ts`, `tests/ghost-extras.test.ts`, `tests/larger-features.test.ts`, `tests/archive-and-notifications.test.ts` (74 tests), plus updates to `tests/downloads.test.ts` and `tests/settings-store.test.ts`.
  - Design notes: ARCHITECTURE.md "P1 additions". Limits: COMPATIBILITY.md (Ghost mode, Downloads, Chat tools, Find in lists, Follow requests log, Notification history, Accent color, Keyboard shortcuts, Languages, Not offered).

- **Stray numbers, third attempt (2026-12-08):** the repost count and Share's count are now also found by position (`countByPosition`, `src/instagram/media.ts`), under or beside the button and before the next action icon, so the fix no longer depends on how Instagram nests the markup. Used when the document-order walk finds nothing. Fixture-tested with mocked layout (`tests/count-position.test.ts`, 656 tests pass); still unconfirmed on live Instagram, and no real markup was captured (no browser tool was available).
- **Live feedback round (2026-12-08, first real Chrome test of the new build):**
  - Save to Gallery confirmed working live: a reel saved and appeared in the Gallery.
  - Still wrong live after the first fix: the repost count stayed behind and Share's count sat after Download. `countSiblingOf` now walks forward in document order instead of assuming the nesting, and the placement uses it. Not yet seen working live (the page may also have needed a reload).
  - Auto-scroll now acts only on `/reels` pages whatever the setting says (`advance` re-checks the route).
  - Downloads default to a folder per author (`TheGram/<username>/…`, audio too), and Save to Gallery files each save into a collection named for the author, created on first use (`ensureCollection`, never reusing a protected collection).
  - Dashboard recolored to AMOLED black with deep indigo panels, bright borders, violet hard shadows and yellow accents; the UI audit caught six yellow fills with light text and they were fixed (audit now has 0 errors). Gallery restyled to match (sidebar panel, 4:5 cards, hard shadows). Popup keeps the shared dark tokens.
  - 652 tests pass, typecheck clean, packages rebuilt.
- **Song on a reel (2026-12-08, owner request):** `reels.music-info`, an opt-in "Show the song on a reel" option in Video controls. It shows the credit Instagram gives the reel (song, or original audio) and copies it on click, from the media answer the reel date already uses. Fixture-tested (17 new tests, 642 total, typecheck clean); no smoke step and no live check yet. It cannot identify uncredited audio (COMPATIBILITY.md). The owner's request to skip "seen" for view-once media was declined under CLAUDE.md's disappearing-media rule.
- **UI pass (2026-12-08):** reorganized the popup around search, grouped dashboard navigation and collapsed feature details, and made Gallery selection and empty states easier to use. The Ghost button stays compact above Instagram’s More control across sidebar widths.
- **Ghost placement follow-up (2026-12-08):** signed-in screenshots showed the button shifting vertically. The button now keeps its position when the More row changes height or is briefly replaced. Both browser audits passed the expanded regression check. Signed-in verification is pending.
- **Settings redesign (2026-12-08):** applied the neobrutalist dashboard design across navigation, presets, settings and account forms, history charts, backup, and the App lock screen.
- **Shell:**
  - feature host with scopes, capability detection, failure isolation, an idle hook, always-on features, and live state for in-page controls;
  - per-account settings profiles;
  - shared DOM and navigation watchers;
  - centralized selectors (`src/instagram/selectors.ts`) and signal names (`src/instagram/signals.ts`);
  - global kill switch.
- **Design:**
  - PRODUCT.md written, then the impeccable direction round. The user chose "One neutral scale" on true black (Full OLED).
  - DESIGN.md and `.impeccable/design.json` refreshed after the last fixes. Both reflect the copy-link fallback's semibold label and the removal of the unused accent token.
  - The impeccable finish review ran four passes:
    - The first eight fixes all scored resolved.
    - The new features got their own review. Confirmation focus on Cancel, button type, speed-button visibility at 1× and Clean feed copy scored resolved. The speed button's selector scored partial and was narrowed to the mute toggle afterwards.
    - The synthetic browser smoke test now checks that the speed button aligns with the mute toggle and clears the reel caption and audio credit. The live-page check remains open.
- **Features, all fixture-tested and smoke-tested in both browsers on synthetic pages:**

  | Feature | Inventory rows covered |
  | --- | --- |
  | Copy clean link | `links.copy-clean-link` |
  | Account isolation and settings profiles | `core.account-isolation`, `adv.setting-profiles` (colors and icons excepted) |
  | Ghost mode | `stories.block-seen`, `dm.no-typing`, `dm.read-receipt-modes` (toggle, partial) |
  | Ghost button on Instagram | `privacy.ghost-button` |
  | OLED dark, always on, Full OLED | `theme.oled` |
  | Clean feed | `filter.ads` (feed), `feed.hide-suggested-posts`, `filter.suggested-accounts`, `filter.meta-ai` (buttons), `filter.threads-button`, `feed.hide-threads-posts` (links) |
  | Fewer distractions | `feed.hide-counts` (except comment counts), `feed.disable-autoplay` (feed videos), `feed.hide-stories-tray`, `explore.hide-grid` |
  | Video speed | `reels.playback-speed`, `reels.remember-speed`, story speed |
  | Confirm actions | `confirm.like`, `confirm.reel-like`, `confirm.story-like`, `confirm.follow`, `confirm.unfollow`, `confirm.comment` |

- **Features, fixture-tested only (no smoke steps yet), added 2026-12-07:**

  | Feature | Inventory rows covered |
  | --- | --- |
  | Video controls | `reels.persistent-scrubber`, `stories.playback` (seek), `stories.pip`, `reels.hold-controls-pip` (PiP part), `media.always-mute`, `reels.no-auto-unmute` |
  | Downloads | `dl.posts`, `dl.reels`, `dl.buttons` (feed, reels), `dl.manager`, `dl.retry`, `dl.background`, parts of `dl.hd`, `dl.hud`, `dl.progress`, `dl.duplicate-check` |
  | Profile tools | `profile.copy-info`, `profile.full-counts`, `profile.visit-history` (no notes), `dl.profile-picture` (profile page) |
  | Simplify Instagram | `nav.hide-tabs` (Reels, Explore, Create), `dm.hide-call-buttons`, `msg.messages-only`, `msg.hide-tabbar` (partial) |
  | Reel limits | `reels.limit-count`, `reels.limit-time`, `reels.limit-weekday` (weekend split), `reels.usage-dashboard`, `reels.limit-exemptions` (exemptions) |
  | Backup and restore | `adv.settings-backup` (encrypted, merging) |
  | Story tools | `links.copy-story`, `dl.stories` |
  | Hidden words and accounts | `filter.hidden-words`, `filter.hidden-accounts` (posts and reels) |
  | Confirm actions (additions) | `confirm.repost`, `confirm.call`, `confirm.follow-request-accept` |
  | Message templates | `dm.templates` |
  | Chat backgrounds | `dm.backgrounds` (presets, partial) |
  | TheGram in Instagram's menu | the PROGRESS task "TheGram entry inside Instagram's own More menu" |
  | Follower analysis | `analyzer.scan` (own account, on request), `analyzer.snapshots`, `analyzer.growth` (partial), also shown in the dashboard |
  | Reels auto-scroll | `reels.auto-scroll`, `reels.auto-scroll-skip-sponsored` |
  | Fewer distractions (additions) | `feed.hide-feed`, `profile.hide-highlights` |
  | Ghost mode (addition) | `search.no-recent` ("Don't save my searches") |
  | Downloads (additions) | `dl.audio-only` (audio button on reels), `dm.voice-download` (direct files only), `dl.filename-prefix` (naming patterns), `dl.save-all-tagged` |
  | Simplify (addition) | `feed.hide-repost-button` |
  | Story tools (addition) | `stories.no-auto-advance` (video stories, partial) |
  | Video controls (addition) | `reels.author-date` |
  | Clean feed (additions) | `media.skip-sensitive-covers`, `filter.lives` (both opt-in) |
  | Quick access | CLAUDE.md's presets, favorites (dashboard and popup) and recently changed settings |
  | Not offered | CLAUDE.md's "Explain unavailable controls": search answers and a dashboard section |
  | Hidden words and accounts (addition) | `filter.stories` (accounts in the tray and viewer), `filter.reels` |
  | Private profile notes (2026-12-08) | PRD "Profile notes", `watchlist.notes` (text): written in the dashboard, shown on profiles in a closed shadow root |
  | Direct outside links (2026-12-08) | `links.strip-tracking-opened` (PRD External link handling): skip l.instagram.com, remove tracking tags; plus `queryWithin` fixes for elements added on their own |
  | Gallery photo editor (2026-12-08) | `gallery.free-crop` (photos), `gallery.limits`: crop and rotate, saved as a copy |
  | Instagram font (2026-12-08) | `theme.fonts` (partial): five installed font stacks for Instagram's text |
  | Focus schedules (2026-12-08) | `msg.messages-only-schedules`: Messages-only mode on a schedule |
  | Like thresholds (2026-12-08) | `filter.engagement-thresholds`, `feed.engagement-filters`, part of `reels.engagement-filters`, in Hidden words and accounts |
  | Troubleshooting report (2026-12-08) | `adv.logs` as a browser equivalent: a content-free report from open Instagram tabs, copied or saved on request |
  | App lock (2026-12-08) | `privacy.app-lock`: passcode lock over Instagram tabs and TheGram's pages, unlocked only in TheGram (smoke-tested in both browsers) |
  | Gallery (2026-12-08) | `gallery.local`, `gallery.import`, `gallery.multi-select`, `gallery.locked-folders`, `gallery.audio-categories`: a Gallery page with collections, tags, search, viewer, ZIP export and passcode-encrypted collections, in IndexedDB per account (smoke-tested in both browsers' IndexedDB) |
  | Full-size photos (2026-12-08) | `media.viewer-zoom`: a button opens the post photo (or carousel slide) in full size, with zoom, no request |
  | Profile picture viewer (2026-12-08) | `profile.photo-zoom`: "View profile picture" in Profile tools, with zoom and keyboard; the viewer is reusable for `media.viewer-zoom` |
  | Open from the popup (2026-12-08) | `links.clipboard-open` as a browser equivalent: paste a link or type @username in the popup's search |
  | Watchlist (2026-12-08) | `watchlist.alerts`: name, bio, links, pronouns, privacy and picture changes; paced checks; in-page notice; dashboard card (smoke-tested in both browsers) |
  | Start page (2026-12-08) | `nav.launch-tab`: opens Instagram on a chosen page on fresh visits only (smoke-tested in both browsers) |
  | Exact dates (2026-12-08) | `ui.custom-date-format`: four date formats via `<time datetime>`, Instagram's text untouched (smoke-tested in both browsers) |
  | Follower growth (2026-12-08) | `analyzer.growth`: Followers and Following charts with change since the last scan and a table, in Your history (UI-audited in both browsers) |
  | Profile and story additions | `profile.follow-indicator`, `stories.view-mentions`, `links.profile-copy-url`, `dl.highlight-covers`, `dl.save-all-profile`, `profile.grid-overlays` |

- **Inventory classification (2026-12-08):** about 70 rows newly classified, each with its reason in FEATURES.md and a summary in COMPATIBILITY.md:
  - unavailable on Instagram Web (gestures, iOS integration, app internals, capture detection);
  - incompatible (unsend logs, replay limits, password-locked reels, reveal and poll bypasses, blocked-composer and account-limit bypasses, call recording);
  - native on the web (copying captions and comments, the story mute button, language, updates);
  - implemented by the core (typo search, per-option switches, request pacing, storage page).

- **Settings core:** choice settings (a number from a fixed list, shown as a select) were added for Reel limits.
- **Shared pieces added with them:** the video control strip (`src/instagram/video-strip.ts`), Instagram's JSON endpoints with cache and 429 backoff (`src/instagram/media-api.ts`), the background download manager (`src/core/downloads/`), an in-page menu (`src/ui/page-menu.ts`), and the dashboard's "Your history" section. The `downloads` permission was added; the reasons are in ARCHITECTURE.md, "Downloads".

- Inventory classification: view-once and disappearing-media circumvention rows are marked incompatible with security and privacy (CLAUDE.md), with reasons in COMPATIBILITY.md.
- Inssist audited (FEATURES.md, "Other references").
- Fixed the "Vitest sometimes runs no tests" problem, caused by a lower-case drive letter in the Vitest CLI path.

- UI and functionality test pass before the next phase (2026-12-07):
  - new `scripts/ui-audit.mjs` checking accessible names, focus visibility, focus not obscured, contrast, target size, overflow and typo-tolerant search, with screenshots for review;
  - fixed the popup's undersized link button, controls hidden under the dashboard's sticky bar, and the narrow nav's cramped counts;
  - full suite, packages, lint and smoke re-run green afterwards.

## Coverage, honestly

Counted from FEATURES.md's inventory table on 2026-12-08, after the cleanup below. These are rough counts by each row's wording:
- 202 active inventory rows (322 before the cleanup);
- about 120 implemented or partly implemented, browser equivalents included (no implemented row was dropped);
- about 80 not yet assessed or not started. Most need a live look at Instagram's markup.

**Cleanup (2026-12-08, on the owner's request):** 120 rows moved to "Dropped from the inventory" at the end of FEATURES.md, with their IDs and text kept so COMPATIBILITY.md and code references still resolve:
- 70 were already classified as never to build (unavailable on Instagram Web, incompatible with security and privacy, native to Instagram Web, or not offered), among them all iOS-only rows, Instants and the view-once and unsend-log rows;
- 50 were cut as low value, duplicate or unrealistic, each with a reason (bulk account actions, story-creation stickers, cosmetic gimmicks, low-stakes confirmations, touch-only gestures, and rows that need an endpoint that does not exist).

PRD scope items were kept. Restore a row to its section if a live look shows it is worth building.

Several implemented rows are partial. None is verified on live Instagram.

## Live feedback

- 2026-12-07, Chrome, signed in, first live use:
  - **Reported:** the ghost button was "completely glitched out" on Instagram's icon rail (a wide pill with a cut-off label, sitting off the rail), and the screen flickered.
  - **Fixed, not yet confirmed live:**
    - the button measures the rail's visible width, treats anything under 160px as the rail, ignores the rail's hover expansion, and waits for resizing to settle;
    - OLED dark no longer re-evaluates (which briefly drops its colors) on every inline style change Instagram makes.
  - **Next:** the user re-checks. If it persists, capture the rail's geometry with the console snippet given in the session (no account data) and fix `measure.ts` and the fixtures from it.

## Parked for the live look (P5)

Modeled on 2026-12-09 and not checked against instagram.com. Each lives in `src/instagram/selectors.ts` or `src/instagram/signals.ts`:
- Ghost mode: whether the mark-read and story-seen requests carry the thread id and media id that "Mark as read" and "Mark as seen" match on; whether a story view is sent when it is opened or when you move on.
- Labels: "Suggested reels" and "Reels for you", "AI info", "Followed by …" and "… liked this", "Voice Clip", "Requested" and "Following", the "Notifications" panel heading, the Share dialog's heading and rows, "Your note".
- Layout: whether the sidebar's entry list and the Share list are flex or grid containers (Sidebar order and pinned people need that), and Instagram's `--ig-*` button and link color variables (Accent color).
- The 29 rows marked "not assessed, needs a live look" in FEATURES.md.

## Blockers

- No authenticated Instagram session in this environment, so every live check is pending. Selectors, labels and request names are modeled, not captured.
- Firefox persistence across a restart needs a signed build or Developer Edition.
- Three RyukGram release pages (v1.3.2, v1.4.5, v1.6.0) could not be fetched on 2026-12-07; bullets from them are unchecked.

## Next actionable tasks, in order

**Store release (2026-12-11): everything scriptable is ready; follow [docs/store/SUBMIT.md](docs/store/SUBMIT.md). Next actionable task: decide the name, then either sign an unlisted Firefox build to close restart persistence or submit; PRD 4 needs a second account and PRD 8 a live comparison (SUBMIT.md, "Gate").**

**The five-part plan is in [PLANS.md](PLANS.md). P1 to P4 are done as far as this environment allows (2026-12-09). Next: P5, testing on live Instagram, which needs the owner: a signed-in account in Chrome and Firefox (two accounts for Ghost mode and PRD check 4). Start with TESTING.md "Outstanding live checks" and "Parked for the live look" below. Separately, the owner can sign the Firefox build on addons.mozilla.org (unlisted) to close the restart-persistence check.**

Fixes made 2026-12-08 from the owner's screenshots, fixture-tested only, awaiting a live look (details in PLANS.md, P1 section 1a): repost count left behind, download buttons placed between Share and its count, auto-scroll jumping above the reels, seek bar ignoring the mouse, Save to Gallery errors, uneven rail spacing. 646 tests pass, typecheck clean. The Share-count and repost-count fixes have tests; the auto-scroll scroller path, seek-bar pointer order and rail spacing do not yet.

Older list:

1. **Personal story archive** (`stories.own-archive`, PRD Stories), if a live look shows your own story media is reachable. Otherwise record the limitation.
2. **Save to Gallery from Instagram:** the download menu and account Gallery import are implemented. Verify a real Instagram media link with a signed-in account.
3. **Story auto-advance:** confirm live how the web viewer advances. Video stories are held (partial); photo stories need a live look.
4. **Live-look items:** the Shop button and friends' avatars on Reels; confirmations for voice messages and reactions; hidden words in comments.

Not assessed, waiting for a live look: `search.hide-trending`, `search.hide-suggestions` and `comments.hide-sponsored`. It is not yet known whether Instagram Web shows any of them (COMPATIBILITY.md, "Fewer distractions").

Whoever has a signed-in session should first run TESTING.md's "Outstanding live checks". Ghost mode with a second account matters most.

- Numbers glitch, real cause (from a saved reels page): Instagram prints each count in its own `div[role="button"]` next to the icon, and the count finder treated that role as another action and gave up. Fixed in `countSiblingOf`; fixture test `tests/real-rail.test.ts`. Fixture-verified only; the live check is still to do.

- Reels rail spacing: every slot in the rail (native and TheGram) is now a fixed 60px, and the empty slot left by a hidden Repost is removed. This came from the real rail markup in a saved page. It is fixture-verified only (659 tests pass, typecheck clean). The live check still to do is to look at the rail with Repost hidden on a real reel.
