# TheGram testing

## Commands

On 2026-12-08 the UI pass passed type checking, all 616 unit and fixture tests, both browser packages, and the Chrome and Firefox UI audit. The audit checks popup search clearing, dashboard search links and skip navigation, Gallery bulk selection focus, and that Ghost keeps its size and leaves More clickable while the sidebar expands and collapses. The synthetic smoke run passed 81 checks in Chrome and 78 in Firefox. The harness cannot read Firefox’s popup and dashboard console events or verify its narrow extension-page layout and focus styles. Signed-in Instagram verification is pending.

The Ghost placement follow-up passed 618 unit and fixture tests and the UI audit in both browsers. The updated audit changes the sidebar width, the More row height and the More icon’s position together. The Ghost button stayed at the same coordinates on all 143 sampled Chrome frames and 144 Firefox frames, with More clickable throughout. Unit coverage also checks temporary removal of the More row.

The settings redesign passed type checking, all 618 unit and fixture tests, and the smoke suite in Chrome (81 checks) and Firefox (78 checks). The smoke suite verifies the dashboard’s palette alongside the OLED feature on Instagram fixture pages. The UI audits reported zero errors, including the locked dashboard, Chrome at 390px and 320px, and the Ghost sidebar transition in both browsers.

The download destination menu passed all 625 unit and fixture tests, plus 83 browser smoke checks in Chrome and 80 in Firefox. Both browsers opened the two options before fetching media and saved a synthetic CDN image into the account’s real IndexedDB Gallery while its tab was open. Live Instagram CDN behavior still needs a signed-in check.

Commands come from `package.json` and the npm lockfile (`package-lock.json`). All were run on 2026-12-07 on Windows 11 with Node 26.13.0 and npm 11.20.0, on the working tree that adds the ghost button, the One-neutral-scale redesign, always-on OLED, Clean feed, Fewer distractions, Video speed and Confirm actions on top of `516591a`. The version number is still 0.1.0.

| Purpose | Command | Result on 2026-12-07 |
| --- | --- | --- |
| Install dependencies | `npm ci` | ok on retry earlier the same day; the first attempt failed with a transient Windows `EBUSY` lock (see Known issues). Not re-run for this change set. |
| Type check (src, tests, scripts) | `npm run typecheck` | pass, 0 errors |
| Unit and fixture tests | `npm test` | pass, 616/616 tests in 54 files (2026-12-08) |
| Chrome build | `npm run build:chrome` | ok → `.output/chrome-mv3/` |
| Firefox build (MV3, `--mv3` explicit) | `npm run build:firefox` | ok → `.output/firefox-mv3/` |
| Both packages | `npm run package` | ok → `.output/thegram-0.1.0-chrome.zip` (130.4 kB), `.output/thegram-0.1.0-firefox.zip` (130.5 kB), `.output/thegram-0.1.0-sources.zip` |
| Firefox add-on lint | `npm run lint:firefox` | 0 errors, 0 notices, 1 warning (Firefox for Android minimum version; desktop only, see COMPATIBILITY.md) |
| Installed-browser smoke test | `npm run smoke` (after `npm run package`) | 2026-12-08: Chrome 81/81 pass. Firefox 78/78 pass, plus 1 not verifiable (see below). The schedule step first failed because it turned on a dependent option before the dashboard had enabled it; the harness now waits for each control and confirms the value. The App lock step turns the lock on, locks from the popup, checks the Instagram tab (also after a fresh load), the dashboard and the popup, unlocks and turns it off. Adding the lock exposed a race in the first popup check, which read the kill switch before the popup had loaded its state. The check now waits for the state. The Gallery step adds real files, makes a protected collection and checks it in each browser's IndexedDB. Firefox gets the files through a `DataTransfer`, because its BiDi cannot set files on extension pages; Firefox has two fewer checks, the restart checks Chrome can run. Earlier versions of this line overstated Firefox's total by two for the runs after Exact dates was added; no check had failed. The harness now answers `web_profile_info` with a synthetic profile (no numeric id, so Follower analysis still stops) and serves a synthetic SVG for `scontent.cdninstagram.com`, for the picture viewer step. The popup step stubs `tabs.create` in the popup page, so it checks the clean address requested without opening Instagram. The Watchlist step first failed in both browsers, a real bug: the first check after adding waited for the storage notification. It is fixed and now reproduced in a unit test. Steps for Exact dates (rendered date, original size, restore) and Start page (fresh visit redirected, reload of Home and off left alone) were added. The Exact dates step first failed in Firefox only because the check expected US date order; Firefox's language writes "1 Dec 2026", which is correct. The check now computes the expected text in the page. Reel limits now has three steps. They seed today's usage 3 seconds short of the 30-minute allowance in `storage.local` from the dashboard page, then check that a background tab counts no time, and check the counter, the note appearing when time runs out (about 3 s), "5 more minutes", and that switching the feature off removes both. The step first failed in both browsers because the Instagram tab was in the background. That was correct behavior: no time counts while the tab is hidden. The step now brings the tab to the front. Adding the Follower analysis step first stopped the whole run: its hidden dialog was still displayed as an invisible full-page layer, a real bug that is now fixed and guarded by a unit test. The Story tools step first failed in both browsers: the button rendered in place instead of fixed. This was a real stylesheet-order bug, now fixed (ARCHITECTURE.md, "Shared visual language"). Eleven steps were added for Video controls, Downloads, Profile tools, the Instagram menu entry, Story tools, Message templates, Hidden accounts and Simplify. The harness now answers `/api/` requests with an empty JSON object and serves a profile page at `/smoke.someone/`. It still never contacts Instagram. |
| UI audit (accessibility and layout, installed browsers) | `npm run ui-audit` (after `npm run build`) | 2026-12-08, latest run (after App lock, Gallery, Watchlist and Instagram font): 0 issues on 11 surfaces in Chrome and 9 in Firefox. The added surfaces are the Gallery (wide and narrow), the image viewer, the locked popup and the Instagram lock cover (screenshot). Earlier the same day, after Start page, Exact dates and the growth charts: Chrome 0 issues, Firefox 0 issues. The dashboard's Tab walk had reached its 160-stop cap, so its last controls went unchecked. The cap is now 300, and the full walk of 173 stops passes in both layouts. Earlier: Chrome: 0 issues on 9 surfaces, re-run after each dashboard change on 2026-12-08. The narrow layout twice overflowed and was fixed: a long URL in a description (now wraps), and a choice select widened by its option labels (now a fixed, shrinkable width). Firefox: 0 issues; focus visibility and the narrow layout not verifiable in this harness (see "UI audit"). Screenshots and `report.json` in `.output/ui-audit/<browser>/`. |
| Synthetic performance comparison (Chrome) | `npm run perf` (after `npm run build`; `PERF_ROUNDS` sets the rounds) | See "Performance (synthetic)" below |
| Everything except smoke | `npm run check` | typecheck + tests + package |
| Smoke test an unpacked store zip (P4 clean install) | `npm run package`, unzip each zip into a new folder, then `SMOKE_CHROME_EXTENSION=<folder> node scripts/smoke-browsers.mjs chrome` and `SMOKE_FIREFOX_EXTENSION=<folder> node scripts/smoke-browsers.mjs firefox` | 2026-12-09: Chrome 96 of 96, Firefox 93 of 93 plus 1 not verifiable |
| Store screenshots and Chrome promo tiles | `npm run screenshots` (after `npm run build`) | writes six 1280×800 PNGs and the 440×280 and 1400×560 promo tiles to `docs/store/screenshots/` from synthetic pages. 2026-12-11: the capture of screenshot 2 timed out in 2 of 4 runs; the script now brings each tab to the front and retries once, and the next 3 runs passed |
| Submit to addons.mozilla.org | `npm run sign:firefox` (listed) or `npm run sign:firefox -- --unlisted`, after `npm run package`, with `WEB_EXT_API_KEY` and `WEB_EXT_API_SECRET` set | not run (needs the owner's AMO keys); without keys it stops with a message, checked 2026-12-11 |
| Regenerate icons | `npm run icons` | writes `public/icon/*.png` |
| Development mode with live reload | `npm run dev`, `npm run dev:firefox` | not run |

### Chat backgrounds fix for 1.0.4, 2026-12-14 (cloud container, no live check yet)

From the owner's report "themes not working", with a screenshot of a chat in Chrome: Dusk marked current, the conversation black. Run in a Claude Code cloud container (Linux, Node 22.23.5) with no access to the owner's browser or to Instagram.
- **Cause, from the screenshot:** every sampled pixel of the conversation was `rgb(0, 0, 0)`, including the top-left corner where Dusk began (`#1c0f1f`). The background was set on `main`, and Instagram's own opaque layers covered it. FEATURES.md had listed exactly this as the unverified risk. The old smoke step passed anyway: it used Pure black and read only `main`'s own color, which cannot tell shown from covered. The old presets were also near-black (Dusk `#1c0f1f`, Midnight `#0b1020`) and faded to black by 70%.
- `npm run typecheck`: pass. `npm test`: 836 of 836 in 76 files, 7 of them new in `tests/chat-backgrounds.test.ts`. With the old presets the preset test fails; with layer clearing disabled 3 layer tests fail.
- `npm run package`: `thegram-1.0.4-chrome.zip`, `thegram-1.0.4-firefox.zip`, sources zip. `npm run lint:firefox`: 0 errors, 1 known warning.
- Smoke, Chrome only (Chromium 158.0.8127.88 from Playwright's bundle, see the notes below; Firefox is not installed in the container):
  - On the fix (build before the version bump): 102 of 102.
  - **On the old code** (`src/` from `de87cff`, same smoke script): 101 pass, and the new chat backgrounds step **fails** (`"shown": false`). The fixture reproduces the live failure.
  - From the 1.0.4 store zip unpacked into a new folder (`SMOKE_CHROME_EXTENSION`): 102 of 102.
- Not run for this change: smoke in Firefox, `npm run ui-audit` (it has no chat background surface; the only new UI is a disabled row in the existing menu), `npm run perf`.
- The container's network proxy logged 20 refused connections to `www.instagram.com:443` during each Chrome smoke run. The harness answers Instagram's requests itself, so these are Chromium's own connection attempts outside the interception, probably preconnects (not investigated); the proxy refused them, so nothing reached Instagram.
- **Live check that remains, in Chrome then Firefox:** load the 1.0.4 build, open a chat, choose Dusk from the moon button beside the message box. A purple tint should show behind the messages, strongest at the top-left, with bubbles unchanged. Scroll the messages and switch chats. Then choose "Instagram's own" and turn the feature off; the chat should be plain black again. If it is still black with Dusk on, check in DevTools whether any element carries `data-thegram-chat-clear`, and which element under the messages has an opaque background.

### Feed fix for 1.0.3, 2026-12-14 (live in Chrome)

From the owner's report that the feed still moved on its own after 1.0.2. Found and checked live in the owner's Chrome (Claude in Chrome, owner's consent, signed-in account, unpacked 1.0.2 build). The feed is `PolarisIGVirtualList`, and its `sizeCache` was read from the page.
- **Cause, live:** with `display: none` on hidden posts, the cache held 1691 px for a 744 px post and -468 px for a 683 px post, next to hidden posts. During reader-paced scrolling (6 wheel ticks every 1.5 s) the page jumped 1452 px on its own and then stopped scrolling. In a faster run it ended in blank padding (9600 px `padding-bottom`, every rendered post above the screen).
- **Fix, live (rules injected into the page on the same build):** 8 scrolls down and 5 up of 8 ticks each moved exactly ±800 px. Nothing moved between scrolls (scrollY sampled every 200 ms). The cache matched every rendered post (0 mismatches, 16 hidden of 46 items), and the videos in hidden posts were paused. A first attempt at 1 px with a -1 px margin pulled the page back up and was dropped.
- `npm run typecheck`: pass. `npm test`: 828 of 828 in 76 files. The new test fails with the old rules.
- `npm run package`: `thegram-1.0.3-chrome.zip`, `thegram-1.0.3-firefox.zip`, sources zip. `npm run lint:firefox`: 0 errors, 1 known warning.
- `npm run smoke` (headless, low priority): 200 pass (Chrome 102, Firefox 98), 0 failures, the 3 known Firefox not-verifiable steps. The sponsored-post step now checks the post sits in place with no height. The "Hide posts marked as AI" step expected `display: none` and failed in both browsers on the first run. It now checks the visible height, and it passes.
- **Live, the 1.0.3 build itself, Chrome (same day).** Reloaded on chrome://extensions with real mouse input (PowerShell, owner's consent). First round: 12 scrolls of 10 ticks, 52 items, 20 hidden, 0 size mismatches, never blank, forward moves only (1000 px, shorter at the bottom while loading). That round also showed the end-of-feed note during a slow fetch, under Instagram's spinner, and the note vanished when posts arrived. Fixed: the note waits while the spinner shows (`FEED_END.loaderWaits`). Second round on the rebuilt extension: 59 items, 25 hidden, 0 mismatches, never blank, and the note never appeared while the spinner showed. 829 of 829 tests.
- **Live, Firefox 162, same day.** Firefox started, TheGram 1.0.3 loaded as a temporary add-on (about:debugging, Load Temporary Add-on), "Start with Standard" in the welcome, Home on the signed-in account. Scrolled with real wheel input (`mouse_event`), measured from the Web Console. 26 rounds of 10 notches down, past "You're all caught up" and "Suggested Posts", and 4 up: 75 items, 0 size-cache mismatches, 0 blank samples, and the note never showed while the spinner did. A rAF probe (5,731 frames, 14 of those rounds and an 8 s pause) logged no on-screen shift of a visible post and no scroll change more than 1.5 s after a wheel event. One earlier 200 ms sample of 3008 px was wheel input piled up while the page waited at the bottom.
- Smoke re-run on the final build: 200 pass, 0 failures, the 3 known Firefox not-verifiable steps.
- **Live check that remains:** the end-of-feed note on an account whose suggestions are all labelled, so the note shows and stays. Also, suggested posts below "Suggested Posts" carry no label of their own and are not hidden (FEATURES.md).

### Feed fixes for 1.0.2, 2026-12-13

From the owner's report: the Home feed stopped showing new posts after a long scroll, and moved up and down. These are fixture results only, with no live browser check (the owner asked for code-only work this time).
- `npm run typecheck`: pass. `npm test`: 827 of 827 in 76 files, with 8 new tests: 6 in `tests/clean-feed.test.ts` ("no jumping, and the end of the feed") and 2 in `tests/dom-watcher.test.ts`. Removing the immediate subscription fails the pre-paint test. Removing the nudge fails 4 end-of-feed tests.
- `npm run package`: `thegram-1.0.2-chrome.zip`, `thegram-1.0.2-firefox.zip`, sources zip. `npm run lint:firefox`: 0 errors, 1 known warning.
- `npm run smoke` (headless): Chrome 102 of 102, Firefox 98 of 98 plus the 3 known not-verifiable steps. It ran on the build before the last small change, where "Show suggested posts" also stops hiding rows of suggested reels; that change is fixture-tested only.
- **Live check that remains, in both browsers:** scroll Home past "You're all caught up" into suggested posts. The page should hold still, the note should appear after the last post, and "Show suggested posts" should show them and let the feed load on. Also check whether Instagram loads more after the dispatched `scroll` event; the note covers the case where it does not.

### Notes on running tests

- In a Linux cloud container running as root (2026-12-14), Chromium refuses to start without `--no-sandbox`, and the smoke script passes no such flag. Point `CHROME_PATH` at a two-line wrapper instead: `#!/bin/sh` then `exec /opt/pw-browsers/chromium-1243/chrome-linux64/chrome --no-sandbox "$@"`, and run `CHROME_PATH=<wrapper> node scripts/smoke-browsers.mjs chrome`. Firefox is not installed there.
- Run Vitest through `npm test`, not `npx vitest`. On Windows, Git Bash and VS Code can report the working directory with a lower-case drive letter (`c:\TheGram`). If any path Vitest receives uses that spelling while another uses `C:`, Vite loads Vitest twice. Every suite then fails before running, with "Vitest failed to find the runner" or "Cannot read properties of undefined (reading 'config')".
  - `scripts/vitest.mjs` spells every path it passes with an upper-case drive: the working directory, the Vitest CLI path and npm's `INIT_CWD`, `npm_package_json` and `npm_config_local_prefix`.
  - Until 2026-12-07 it corrected only the working directory. The CLI path, resolved from the script's own location, kept the lower-case spelling, which caused the intermittent "no tests" runs recorded earlier.
  - Confirmed by reverting only the CLI-path correction: every suite failed again. With the fix, 6 of 6 runs from a lower-case working directory passed.
- `npm run smoke` needs Node 22.18+ or 23.6+ (built-in TypeScript type stripping, used to import the fixture module). It drives the locally installed browsers through `puppeteer-core`. `CHROME_PATH` and `FIREFOX_PATH` override the default Windows install paths. It never contacts Instagram: requests to `https://www.instagram.com/` are answered with the markup from `tests/fixtures/instagram.ts` (a profile page at `/smoke.someone/`, `{}` for `/api/` paths), and all other requests are aborted. Downloads are therefore checked only up to the media-info request.

## Live, Firefox, 2026-12-11 (owner's signed-in account, real input)

Firefox 162.0 on Windows 11, TheGram installed through `about:debugging` → *Load Temporary Add-on* from `.output/thegram-0.1.0-firefox.zip` (the store package), later from `.output/firefox-mv3/` after fixes. Driven with real mouse and keyboard (Windows `SendInput` from PowerShell, desktop screenshots); page state read in the Web Console (`copy()` to the clipboard, counts only). Settings changed for a check were put back (Fewer distractions, Clean feed, Ghost mode).

| Check | Result |
| --- | --- |
| Install from the store zip | pass: installs as a temporary add-on; the first-run welcome opens by itself (not observable in the headless smoke); host access to www.instagram.com granted ("Can always read and change data on this site") |
| PRD 1, popup and dashboard | pass: both render; the popup names the signed-in account. Multiprocess Browser Console filtered for `moz-extension` and `thegram`: no TheGram errors, only Firefox's own "older version will be disabled" notices from the reloads |
| PRD 2, keyboard change (effect) | pass: in the dashboard, Tab to Feed and Explore, Enter, Tab to Clean feed's switch, Space: "Suggested for you" returned on the feed; Space again hid it. Restart persistence still needs a signed build |
| PRD 3, feed → Reels → Messages × 3 by Instagram's rail | pass: every round one download control per post (4 posts), 14 controls and 40 TheGram nodes on the feed each time, 0 controls left in Messages |
| PRD 5, download, cancel | pass: a 35.6 MB reel saved to `Downloads/TheGram/collegelife/` (valid MP4), a 6 MB one to `claudeai/`; pressing the button during a download cancelled it (Firefox's list: "Canceled", no file left) |
| PRD 5, file type | **failed, fixed, pass**: a photo saved as `….heic` held JPEG bytes (the CDN path ends in `.heic`, `stp=dst-jpg…` converts it). `extensionFor` now takes the format from `stp`; the same post then saved as `….jpg` (JPEG bytes) |
| PRD 6, a filter on and off (popup search "hide like counts" → "Turn on Fewer distractions") | pass: counts and "Liked by" hidden, back when the option was turned off |
| PRD 7, kill switch from the popup | pass: 39 TheGram nodes → 0, suggestions back, the comments dialog still opens; resume → 39 again |
| Add-on reloaded under an open tab | **failed, fixed, pass**: Firefox injects the content script again and leaves the old copy's DOM: every stylesheet twice, two Ghost buttons. The new copy now clears the leftovers first (`src/core/leftovers.ts`); after a reload under the tab: one of each stylesheet, one Ghost button, one control per post |
| A post on its own page (`/p/<code>/`) | **failed, fixed, pass**: no `<article>` there, so no Download or Copy link. Now found from the post's own action row (`postBlockFor`); both buttons appear beside Share and work. Chrome has the same markup (not re-checked live in Chrome) |
| Video controls on feed videos | pass: picture in picture, speed and seek bar shown on hover |
| Popup Copy clean link on a post page | pass: clipboard `https://www.instagram.com/p/<code>/` |
| Ghost mode, story view | pass in this browser: turned on from the popup, opened a story; the Ghost button showed 1 and the popup "Held back on this tab: 1 story view". What the other account sees was not checked from a second account in Firefox |
| Focus ring | pass: visible on each Tab stop in the popup and the dashboard |
| Dashboard below 760 px | pass: at 700 px the sidebar becomes a Section menu, no horizontal overflow |

After the fixes (same day): `npm run typecheck` clean, `npm test` 812 of 812 in 76 files, `npm run package`, `npm run lint:firefox` 0 errors; smoke from the new zips unpacked into new folders: Chrome 102 of 102, Firefox 98 of 98 plus the 3 known not-verifiable steps; `npm run ui-audit` 0 errors in both.

Not done in Firefox: PRD 2 restart persistence (temporary add-ons are removed on restart; needs AMO signing), PRD 4 (a second account), PRD 8 (no extended comparison was run).

Small finding, fixed afterwards: after the welcome closed, the dashboard stayed scrolled to where the welcome was (the "Settings" title under the sticky bar) and focus was left on the hidden button. Closing it now drops `#welcome`, returns to the top and focuses the status line (`tests/welcome.test.ts`); not re-checked live.

## Cloud review of the store and Firefox work, 2026-12-11

`/ultrareview` on `main` (10 findings). Two were false: `src/core/leftovers.ts` and `tests/post-page.test.ts` were said to be missing, because the review read the tree before they were committed (both are in `9602f94`). The rest were fixed, each with a test where code changed:
- Ultra HDR photos (`stp=dst-jpegr…`) would be named `.jpegr`: only known formats are taken from `stp`, every JPEG form saves as `.jpg` (`tests/media-api.test.ts`).
- A post block without the post's time link (comments between them) resolved only when centered in the window: a post block now takes its post from the page address, or in a dialog from the post's own time link, never a comment's (`tests/post-page.test.ts`).
- `/<user>/reel/<code>/` pages were counted as posts, so the Reels settings and the audio button did not apply: counted as reels now.
- Any dialog counted, so the story viewer could have got Download and Copy link buttons that copy a sticker's post: only a post's page, or a dialog showing a post's time link, and never `/stories/`.
- Skip in the welcome left focus on a hidden button (the empty status line is not rendered): focus goes to the page title (`tests/welcome.test.ts`).
- `npm run sign:firefox` split Windows paths with spaces: arguments are quoted for the shell (checked with a path containing a space).
- The screenshot retry could not get past puppeteer's per-context screenshot lock, and its 30 s timer kept the script alive: `protocolTimeout: 30000` makes a stalled capture reject and release the lock, and the race and timer are gone.

## Store submission run, 2026-12-11

On the tree after `35277e4` plus the store material (no extension code changed): `npm run typecheck` clean; `npm test` 802 of 802 in 74 files; `npm run package` → `thegram-0.1.0-chrome.zip` (396.1 kB), `thegram-0.1.0-firefox.zip` (396.2 kB), `thegram-0.1.0-sources.zip`; `npm run lint:firefox` 0 errors, 1 known warning (Firefox for Android). **Source reproducibility:** the sources zip unpacked into an empty folder, `npm ci && npm run build:firefox` → all 31 files of `.output/firefox-mv3` byte-identical (SHA-256) to the package. Smoke from the zips unpacked into new folders: Chrome 102 of 102; Firefox 98 of 98 plus 3 not verifiable (first-run tab, extension-page console, framed App lock form). `npm run ui-audit`: 0 errors in both; Firefox's 6 "not verifiable" notes for focus and narrow layout as before. `npm run screenshots`: 6 screenshots and 2 promo tiles. Live checks unchanged: see docs/store/SUBMIT.md "Gate".

## Chat bar placement fix, 2026-12-11

`npm run typecheck` clean; `npm test` 802 of 802 (new: no chat bar over the loading skeleton, then one bar in the header). `npm run build`, then `npm run smoke`: no failures in Chrome or Firefox (Firefox's 3 known not-verifiable steps). `npm run ui-audit`: `instagram-chat` 0 issues in both. Synthetic chat pages (unit fixtures, smoke, UI audit) now include a message box, since TheGram places the chat bar's fallback only once one exists. Live check outstanding: restart Chrome straight into a chat (`/direct/t/<id>/`) and confirm no buttons appear above the skeleton and that both appear beside the call buttons once the chat loads.

## Release run, 2026-12-11

`npm run typecheck` clean; `npm test` 801 of 801 in 74 files; `npm run package` → `thegram-0.1.0-chrome.zip` (396.1 kB), `thegram-0.1.0-firefox.zip` (396.2 kB, larger than on 2026-12-09 because of the bundled fonts); `npm run lint:firefox` 0 errors, 1 known warning. Smoke from the zips unpacked into new folders (`SMOKE_*_EXTENSION`): Chrome 102 of 102, Firefox 98 of 98 plus 3 not verifiable (console of extension pages, the framed App lock form, the extension's own first-run tab). `npm run ui-audit`: 0 errors in both, including every dashboard page, the welcome card and the stretched-layout check.

## Live, Chrome, 2026-12-11 (owner's signed-in account, real input)

Chrome 156 on Windows 11, the unpacked `.output/chrome-mv3` build reloaded after each fix. Driven with real mouse and keyboard input (Windows `SendInput` from PowerShell, desktop screenshots) because the browser tool cannot open extension pages; page state read with Claude in Chrome. Settings changed for a check were put back afterwards (Fewer distractions off, Reels auto-scroll off, Notification history off, the pinned list empty).

| Check | Result |
| --- | --- |
| PRD 7, kill switch from the real popup | pass: 29 TheGram nodes → 0 on pause, badge "OFF", popup "Paused on Instagram", Instagram stays usable; resume brings all 29 and the Ghost button back |
| PRD 6, a filter off and on (popup search → Fewer distractions, "Hide like and view counts") | pass: 23.5k, 97 and 4,680 hidden on the first feed post when on, shown again when off |
| PRD 5, download with cancel and failure | pass: cancel right after "Download locally" returns the button to Download with no file and no `.crdownload`; an extension reload under the tab shows "Downloads need TheGram to be reloaded"; after reloading the tab the reel saved to `Downloads/TheGram/<author>/` |
| Reels auto-scroll (turned on with the new "Turn on …" link in popup search) | pass: moved to the next reel when the first ended, centred |
| Notification history | **failed, fixed, pass**: grouped notifications were split into fragments ("@name", "name Verified"); rows are now read around each `<abbr>` age; 21 new entries after the fix were whole notifications |
| Pinned people in the Share list | pass for a person Instagram lists (moved to the first slot by CSS order); a person Instagram does not list cannot be pinned (already in COMPATIBILITY.md) |
| Ghost button with Notifications open | **failed, fixed, pass**: it stayed on top of the panel; now hidden while the panel replaces the rail, back when it closes |
| Explore grid previews | **failed, fixed, pass**: speed and picture-in-picture buttons appeared on hover previews; skipped now; feed videos keep all three controls |
| Extension reloaded under an open tab | **failed, fixed, pass**: the old content script threw "Extension context invalidated"; it now removes its controls when the tab is shown or pressed and offers "Reload" |
| Chrome's Errors list for TheGram | 10 entries before (WebSocket CLOSING/CLOSED from Ghost mode's wrapper, context invalidated, "watched stories not saved"); fixed, cleared, and empty after the rest of the session |
| Keyboard shortcuts | Chrome left Alt+Shift+P unset in this profile (Alt+Shift+G was set); the new Quick access card shows "Not set" and opens `chrome://extensions/shortcuts` |
| Dashboard at 1872×990 | **failed, fixed, pass**: a one-card page (Stories) stretched to the sidebar's height; the empty Favorites card's title floated mid-card; "Layout and navigation" wrapped; the sidebar did not fit. All fixed; the UI audit now checks stretched pages |

| PRD 3, feed → Reels → Messages, three rounds by Instagram's own links | pass: one TheGram control of each kind per feed post every round, Reels controls present, none left over in Messages |
| Hidden chats | pass: Hide this chat removed the row from the inbox with "1 chat hidden by TheGram — Show", the Share list left the chat out, and Show brought it back |

Not done live: Firefox (not signed in to Instagram there; signing in is the owner's step), PRD 4 (one account), PRD 8, skip sponsored reels, App lock on a real tab.

## Re-run on the uncommitted page-cache and redesign tree, 2026-12-10

Run on Windows 11, headless Chrome 156 and Firefox 161, on the working tree on top of `75a6826` (redesign, `src/instagram/page-cache.ts`, the `unavailable` media error). Instagram was never contacted; nothing here is a live result.

| Command | Result |
| --- | --- |
| `npm run typecheck` | first run: 3 errors in `tests/watchlist.test.ts`; after the fixes below: pass |
| `npm test` | first run: 3 failed of 773; after the fixes: 773 of 773 pass in 67 files |
| `npm run package` | Chrome and Firefox zips built (Firefox 388.5 kB) |
| `npm run lint:firefox` | 0 errors, 0 notices, 1 known warning |
| `npm run smoke` | first run: Watchlist step failed in both browsers; after the fix: Chrome 100 of 100, Firefox 97 of 97 plus 1 info (restart persistence, as before) |
| `npm run ui-audit` | 0 issues: Chrome 20 surfaces, Firefox 17 surfaces |

What failed, and why (test bugs; the product code behaved as intended):

- `tests/media-api.test.ts` and `tests/page-cache.test.ts` expected `not-found` for a bare 404 with no content type. Since the media API change, a 404 that is not data (a web page) means the endpoint is gone (`unavailable`), not the post. The tests now send a JSON 404 for `not-found` and also check that an HTML 404 gives `unavailable`.
- The new Watchlist test "never marks a watched profile missing for an endpoint that is gone" had been written outside the `describe` that defines `fetchMock`, and it read a `status` field that `WatchEntry` does not have. It now lives in "Watchlist on Instagram", starts the feature through the host, asserts a profile request was made, and checks `missing` is false with the old fields kept. Checked by putting the old behavior back (HTML 404 treated as `not-found`): the test fails.
- Smoke "watchlist": expected exactly one `web_profile_info` request, saw 0. Earlier steps load @smoke.someone's profile on the same page, so the page cache answers the first check without a request, which is the intended saving. The step now accepts at most one request and also requires the dashboard row to read "Checked …", so a check that reads nothing still fails.

**Live check, same day (Chrome, owner's signed-in account, owner-loaded build of this tree, through Claude in Chrome):**

| Check | Result |
| --- | --- |
| Page cache installed in the page | yes; on the home feed it held all 4 visible posts by code and id, the carousel with all 7 items |
| Download menu on a feed carousel, "Save to Gallery" | no `/api/v1/media/…/info/` request; the post was answered from the page |
| "Save to Gallery" on a feed video | "Saving to Gallery…" then "Saved to Gallery"; only Instagram's own `/ajax/` requests went to www.instagram.com |
| Profile page cache | the opened profile was captured with `follower_count`, `following_count`, `media_count`, `pk`, biography, links and HD picture; counts matched the page |
| Profile tools "View profile picture" | the HD picture opened in the viewer with no `web_profile_info` request; Escape closed it and focus returned to Profile tools |
| Console | no TheGram errors |

Not checked live: the Watchlist round on a profile not loaded on the page (expected: `unavailable`, never "missing"), Firefox, the Gallery contents page itself (the save was confirmed by its in-page feedback only).

## Results by layer, 2026-12-09 (PLANS.md P2)

Run on Windows 11 with Node 26.13.0, headless Chrome 156.0.8078.48 and headless Firefox 161.0.1, on the working tree after P1 and P2. Instagram was never contacted. Live results are kept apart: nothing below is a live result.

**Commands and results**

| Command | Result |
| --- | --- |
| `npm run typecheck` | pass, 0 errors |
| `npm test` | 757 tests in 65 files pass (after the review fixes and selector health) |
| `npm run build` | Chrome and Firefox MV3 builds ok; both manifests carry the three keyboard commands |
| `npm run lint:firefox` | 0 errors, 0 notices, 1 known warning (Firefox for Android minimum version) |
| `node scripts/smoke-browsers.mjs chrome` | 100 of 100 checks pass (latest run, with every step below) |
| `node scripts/smoke-browsers.mjs firefox` | 97 of 97 checks pass, plus 1 not verifiable (restart persistence, as before) |
| `npm run ui-audit` | 0 errors in Chrome and Firefox; the 5 "info" rows are the known Firefox focus and narrow-layout limits |
| `npm run perf` (20 and 80 rounds) | see "Performance (synthetic)", 2026-12-09 |

**Fixture tests (Vitest, synthetic markup)** for the features added in P1: see the coverage table rows dated 2026-12-09. P2 also added the tests PLANS.md asked for on 2026-12-08: the auto-scroll scroller path (`tests/reel-autoscroll.test.ts`, "where it scrolls": own scroller, page scroll, fallback, nested units, last reel), the seek bar in a real pointer event order (`tests/video-controls.test.ts`), rail marking (`tests/real-rail.test.ts`, `markRail`), and Save to Gallery with a redirect, a generic content type, whole and partial 206 answers, audio, expired links and SVG (`tests/gallery-save-media.test.ts`). Each was checked by putting the old behavior back: the auto-scroll change failed 2 tests, the seek-bar change 1, the audio change 1.

**Browser smoke steps (installed builds, synthetic pages)** added 2026-12-09, each passing in both browsers:

| Step | What it proves in the real browser |
| --- | --- |
| Accent color | the attribute is set live, `--ig-primary-button` computes to the chosen color, the dashboard preview follows, off restores |
| Clean feed: AI posts | an "AI info" post is hidden live (computed `display: none`), others stay, off shows it |
| Find in lists | a named search box appears over an account dialog; typed keys narrow the rows; Escape clears |
| Simplify: sidebar order | "Messages first" gives the Messages entry a computed CSS order of -10; Instagram's order restores |
| Video controls: keyboard | M mutes and unmutes the video in view |
| Chat tools | "Hide this chat" by keyboard stores the chat for the account and hides its inbox row with the note; forgetting it shows the row |
| Ghost mode: Mark as read | a read-receipt request made in the page world is held (it never reaches the network), and "Mark as read" sends exactly one request |
| Chat backgrounds | Dusk shows through Instagram’s opaque message layer, a bubble keeps its color, off gives the layer back (step replaced 2026-12-14; the earlier step only read the pane’s own color) |
| Notification history | a notifications panel is stored for the account and listed in Your history |
| Follow requests log | Follow turning into Requested is stored as pending and listed in Your history |
| Reels auto-scroll | a real clip recorded in the page plays to its end, and the next reel is scrolled to the top |
| Song on a reel | the credited song from a synthetic media answer shows on the reel after it plays, named; off removes it |
| PRD check 3 | three rounds of client-side feed → reels → messages → feed leave one control per post, none left over, and the action looks up the post now shown |
| Story tools: Mark as seen | a held story view is sent only when "Mark as seen" is chosen from the story menu |
| Ghost mode: read on reply | sending a message releases that chat's held read receipt |
| Chat tools: pins, folded reels, Notes row | a pinned person's row is drawn first in a flex Share list; a shared reel folds and Show brings it back; the Notes row is hidden while inbox rows stay |
| Simplify: Save, Share, scroll lock | Save and Share leave posts while Like stays; the wheel and the down arrow are stopped on Reels |

Two existing steps failed first, and both were out-of-date checks, not code bugs: the dashboard palette check still expected the paper colors the dashboard had before its AMOLED redesign of 2026-12-08, and the Save to Gallery step expected the old file name and the `redirect: 'error'` option that the 2026-12-08 fix removed. Both checks were updated. Three new steps failed first because of the harness: reading storage before the Follow button had settled, a video placed outside the viewport, and page-world overrides that TheGram's isolated world cannot see (auto-scroll now uses a real recorded clip).

**UI audit surfaces** added 2026-12-09, 0 errors in both browsers: the dashboard with every Options panel open (live previews and the new lists), a chat with "Hide this chat" and "Mark as read", the inbox's hidden-chats line, Find in lists over a followers dialog with text typed, and the follow-request note on a profile. The audit's profile page first showed the wrong signed-in account; that fixture was fixed.

**Not covered by any browser step yet:** the browser-level keyboard shortcuts (the harness cannot press them), the story archive, the local seen and read marks, and Find in lists' row counts beyond one dialog. They are fixture-tested.

**Live (signed-in Instagram), Chrome, 2026-12-09** (the owner's account through Claude in Chrome; only structure and counts were read, no names or messages recorded):

| Area | Result |
| --- | --- |
| Feed | pass: posts are `article`; Like, Comment, Repost, Share, Save labels match; Copy clean link and Download sit after Share; Clean feed hid 2 suggested items; video speed, picture in picture and seek bar on feed videos |
| Stories tray | pass: items are `div[role=button]` labelled "Story by …, not seen"; the tray selector matches through the label (no links) |
| OLED dark | pass: `__fb-dark-mode` on `<html>`, background variable `0, 0, 0` |
| Profiles | pass: header, profile menu, Follower analysis on your own profile; exact count from the tooltip, Follow and Message labels, highlights and grid on a large profile |
| Messages inbox | **failed first, fixed and re-checked:** rows are `div[role=button]` without links; Chat tools and the local read marks now match by title; Hide this chat and Show worked live |
| Chat page | **failed first, fixed and re-checked:** the old build put the chat buttons at the top of the whole window; the chat bar now sits beside the header's info button |
| Labels | **fixed:** "Audio Call", "Video Call" and "Post" (Create); "Hide call buttons in chats" then hid both live |
| Ghost mode, read receipts | partial: opening a chat with Ghost mode on left it unread and the panel counted held read receipts; the other side is not checked |
| Ghost mode, other side | **pass (owner's report, 2026-12-10):** the owner confirmed Ghost mode works as seen from the other account. Which signals (story views, read receipts, typing) were each checked was not itemized, and Firefox is not checked |
| Not checked live | Notifications panel content (Notification history was off), the Share dialog, Find in lists, follow requests, Reels auto-scroll (off), Firefox |

**Live, Chrome, 2026-12-10** (same account and method; only structure, counts and positions were read; the build loaded was the one before `videoAnchor` changed):

| Area | Result |
| --- | --- |
| Reels rail | pass: one Copy clean link, Download and Download audio per reel across 6 reels, 60 px apart (Instagram's Save has the same rhythm); Repost hidden with its count |
| Video speed, seek bar, picture in picture (Reels, feed, stories) | **failed, fixed in code:** shown on hover but never clickable; `document.elementFromPoint` at each control returned Instagram's tap-to-pause layer, and a click on the seek bar toggled play instead of seeking. Moving the live controls to the anchor the fix computes made all three hit-testable on a reel, a feed video and a story (nesting 12 to 17 levels); a real click then seeked a reel to 25 % and set 1.25× without pausing. Re-check after reloading the rebuilt extension |
| Downloads (PRD check 5, reel) | pass: Download locally saved an MP4 (4.2 MB, video and audio tracks) under the author's folder. Cancel and failure recovery pending |
| Story viewer | Story tools button clickable; Ghost mode was on with every option, so the views were held |
| Start page | Instagram's home opened the Messages inbox, as the owner's Start page or Messages-only setting asks; the Home button still reached the feed |

**Live, Chrome, 2026-12-10, after reloading the rebuilt extension** (build with the new `videoAnchor`):

| Area | Result |
| --- | --- |
| Video speed, seek bar, picture in picture | **pass:** on a reel, real clicks seeked to 75 % (5.56 s of 7.34 s) and set 1.25× without pausing (speed put back to 1× afterwards); every control hit-testable on two feed videos and a video story; in the story the strip sits left of Instagram's mute and pause, the seek bar along the bottom edge |
| Start page | pass: `/?variant=following` opened the Following feed |
| Share dialog | `[role=dialog]` labelled and headed "Share"; 20 rows, `div[role=button]` with a picture and one text (the display name), in a flex container. **Found:** no usernames in rows, so hidden chats are now also matched by title, and pinned people by the name learned when their chat is opened (both fixed, fixture-tested; not yet seen live). Clean feed hid "Share to Threads" |
| Clean feed | pass: 23 feed posts scanned while scrolling; 11 hidden by TheGram (5 of them sponsored); no visible sponsored or "Suggested for you" post |
| Kill switch (PRD check 7) | not verifiable here: synthetic Alt+Shift+P does not reach browser extension commands, and Claude in Chrome cannot open the popup. Needs the owner |

## Automated coverage

| Area | Suite | What is covered |
| --- | --- | --- |
| Link cleaning | `tests/urls.test.ts` | igsh, igshid, igsi, utm_*, img_index and fragments removed. Username-prefixed, `/reels/`, `/tv/`, `m.` and `instagr.am` links canonicalized. Audio, profile, story, explore, look-alike domain, scheme-less foreign host and non-http inputs rejected. |
| Search | `tests/search.test.ts` | Label and keyword matches, typos (`clen lnik`, `trackng`, `reals`, `olde`, `ghots`), synonyms (`amoled`, `dark mode`, `anonymous story`), prefixes, ranking, empty and unrelated queries, edit distance |
| Settings persistence | `tests/settings-store.test.ts` | Defaults, per-profile keys, kill switch stored outside every profile, invalid ids, types and profiles, concurrent writes, watchers with a changing target and stop(), corrupt data, migration of `settings:default` to the first account, isolation of a second account, concurrent registration from two tabs, fallback to the last account, shared profiles, rename, delete (accounts move to default, settings removed), forgetting an account (its data only, also not `bobby`'s for `bob`), per-account data writes not reloading settings, dependency chains and cycles |
| Profiles and accounts (rules) | `tests/accounts-directory.test.ts` | Username validation, first account adopts default, later accounts get their own profile, a returning account reuses it, write throttling, profile choice for known, unregistered and unconfirmed accounts, linking, name cleaning, removal rules, normalization of malformed data, popup account view and "Used by" text |
| Account detection | `tests/account-detect.test.ts` | Profile-link parsing (reserved paths, deeper paths, other hosts, bad characters), sidebar and narrow bottom bar, feed/reels/messages pages, post authors never taken for the account, login page and story viewer without a bar, ambiguity refused, page regions rejected as the bar, watcher: start, late render, account switch, href change, sticky through the story viewer, no page scan while unchanged, subscription released |
| Ghost mode, page-world shim | `tests/ghost-shim.test.ts` | Recent-search requests recognized and held only when that option is on; recognition of story views, read receipts and typing (names in headers and bodies, older names, REST paths, other paths and hosts, look-alike names, message frames never treated as typing, oversized frames), fetch, XHR, sendBeacon and WebSocket: forwarded at once when off or unrelated, held until settings arrive, dropped with a 200, sent when settings say so, released after the hold limit, held again when settings become unknown, malformed settings ignored, synchronous XHR not held, forwarding on TheGram errors, single install, ping |
| Ghost mode in a page | `tests/ghost-mode.test.ts` | Off by default, holding back and counting for the popup, options followed live, kill switch and turning off release everything, account change holds signals for the next account, unloading releases, forged counts ignored, missing shim detected, held signals during account detection with the content runtime |
| Content runtime (PRD check 4 at fixture level) | `tests/content-runtime.test.ts` | Features wait for the account; settings stay with the account they were made for across in-place switches and reloads; previous account's features stop before the next account's settings load; features receive the confirmed account and restart on change; grace-period fallback with `account: null`; forgotten open account registered again without a restart; failed registration recorded without the username and not retried in a loop; kill switch stops account observation and resuming picks up a switch made while paused; starting paused observes nothing; stop() releases features, observers, timers and the storage listener; answer to the popup, also while paused |
| Feature isolation and lifecycle | `tests/feature-host.test.ts` | Start and stop, injected styles, failing feature cleaned up while others keep running, no retry loop, capability detection, kill switch releasing listeners, observers, timers and scopes, restart on settings change, idle hook (off, paused, failed, not on account change, idleAll), a throwing idle hook recorded |
| Observation and navigation | `tests/dom-watcher.test.ts` | Observer only while subscribed, top-most batching, own nodes ignored, overflow bound, subscriber errors isolated, listeners removed during a delivery not called (DOM and navigation), pushState and popstate detection without timers |
| Copy clean link | `tests/copy-clean-link.test.ts` | Placement after Share, accessible name, copied link, idle reset, click and key isolation from Instagram, lazy posts, no duplicates on re-render, recycled nodes, non-English fallback bar, Reels viewer (current reel, refusal for others, own permalink, audio links ignored), Messages composer not mistaken for a reel, per-surface options, live removal, kill switch cleanup with native controls still working, late clipboard result after pause, three feed → reels → messages → feed rounds, clipboard fallback and failure |
| OLED dark | `tests/oled-theme.test.ts` | Color parsing (triplets, hex, rgb/rgba, translucent and invalid values refused), luminance, planning (light page untouched, dark backgrounds black in their own format, menus lifted or black, light values never darkened, background fallback), generated stylesheet, real cascade on a modeled stylesheet, always on with no setting, Full OLED, live light ↔ dark switching, stopping and the kill switch restore colors and stop observing, page without known variables with one content-free warning, coexistence with Copy clean link |
| Ghost button | `tests/ghost-button.test.ts`, `tests/ghost-button-placement.test.ts` | Shadow root on `<html>`, named split button, one click writes the active profile, live counts, re-render in place without losing focus, panel opens from the chevron with focus inside, Escape and outside click close it, options wait for ghost mode, no OLED switch, events kept from Instagram, removal when off or paused; placement in the sidebar above More, at the bottom, ignoring foreign controls, rail, bottom bar and corner; status line wording |
| Clean feed | `tests/clean-feed.test.ts` | Sponsored and suggested posts, suggestion blocks, Meta AI and Threads links hidden; normal posts and captions mentioning the words left alone; Threads links off by default; posts loaded later; recycled posts shown again; each option on its own; PRD check 6 at fixture level: off and kill switch bring everything back; sensitive covers opened only when chosen and only within the button's own post; live tray items hidden only when chosen |
| Fewer distractions | `tests/distractions.test.ts` | Count texts recognized and other short texts refused; off by default; counts beside icons, the likes line and "Liked by" hidden, a caption number and the post left alone; reels column counts and later reels; stories tray on Home only, also when it loads later, profile highlights untouched; Explore note with a named section, "Show Explore this time" reveals and focuses the grid until the next navigation; Explore search and tag pages untouched; a feed video that starts by itself pauses, one started by a click in its post plays and may restart, a recycled video asks again; reels, clicks in another post and the autoplay option off are respected; each option on its own; off and the kill switch restore everything and release observers and navigation listeners; independent of Clean feed's hiding in both directions; Home feed note with show-once, off by default; highlights row hidden without the post grid |
| Video speed | `tests/video-speed.test.ts` | Speed steps; one named button per video in its wrapper, no duplicates; click changes every video and never reaches Instagram's handler; new videos and source swaps get the speed; remembered per confirmed account only; nothing stored without an account or with remembering off; off removes buttons and restores 1× |
| Confirm actions | `tests/confirm-actions.test.ts` | Off by default; like held until confirmed and done exactly once; the question names the action; Cancel and Escape undo and return focus; follow, unfollow; story likes as their own option; double click on a photo; comments by button and Enter only when on; reposts and calls; follow-request accepts only in a request row and only when chosen, other Confirm buttons untouched; only chosen actions asked; off and pause remove everything |
| Video controls | `tests/video-controls.test.ts` | Reel date text, pill after play, one request per reel, off by default, removed when off; time format; one named seek bar per video, hidden without a timeline; follows playback, seeks when dragged and holds still under the pointer; arrow keys ±5 s, Home and End, keys never reach Instagram; pointer events kept from Instagram while clicks elsewhere on the video pass; seek bar off on its own; picture in picture hidden where unsupported, named button in the shared strip after the speed button, opens, re-enables a disabled player, shows pressed, closes; speed button and strip survive turning picture in picture off; always-mute off by default, mutes each new source once and respects an unmute; off and pause remove everything and release scopes; later videos |

| Song on a reel | `tests/reel-music.test.ts`, `tests/media-api.test.ts` | Credit parsing (song, original sound, post music, bad shapes, control characters, length); off by default makes no request; one request serves date and song; no credit shows nothing and asks once; refused request leaves the reel alone; click copies and does not reach the page; recycled player; off, feature off and kill switch remove it and release scopes. Fixture only: no smoke step, field names not captured live |
| Downloads: media lookup | `tests/media-api.test.ts` | DASH audio track (best bandwidth, `&amp;` unescaped, single videos only); shortcode ↔ media id (incl. long private codes), largest photo and video version, carousel order, empty answers, full-size profile picture, extensions; one same-origin request with the web app id per item, in-flight sharing, bounded cache, 429 pause for every request and recovery, sign-in, missing and network errors |
| Downloads: background manager | `tests/download-manager.test.ts` | Completion and per-file progress, at most 3 at once across jobs, network retry with backoff then failure after 3 attempts, no retry for expired links, cancel (active cancelled, queued never started, one report), cancel from the browser's download list, refused downloads, recovery after a background restart; only https Instagram media hosts and traversal-free relative names accepted, file count bounded |
| Downloads: in the page | `tests/downloads.test.ts` | Naming patterns with the post's date; Voice-message button only for direct media files, saved and removed when off; audio button off by default, saves the manifest's audio track as .m4a without touching history, explains reels without one; file names; button after Share and after Copy clean link; one lookup and a correct start message; aria-busy progress, completion, announcement; history for the confirmed account only, "downloaded before" on a later page; nothing stored without an account; cancel by second click; failure messages and retry; rate limit sends no job and pauses later lookups; clicks kept from Instagram; per-surface option; pause cleanup; bounded history |
| Profile tools | `tests/profile-tools.test.ts` | Profile paths; copy-all text; exact counts from titles without touching text, already-exact counts left alone, off and non-profile pages untouched; menu button after the username outside its link, no duplicates; keyboard menu, one cached profile request, each copy, status, Escape returns focus; profile picture through the download manager; unavailable answer keeps username copy working; cleanup; visit history off by default, per account, never one's own profile, nothing without an account, repeat window and bound; Follows you off by default, one shared request, never for one's own profile; highlight covers in one job; tagged posts from the tags feed named after their own owners; last posts read page by page and queued one job per post with a final count; bulk items optional; grid numbers off by default, likes or plays, comments and date with a spoken sentence, hidden counts respected, one page for a small grid, removed when turned off |
| Simplify Instagram | `tests/simplify.test.ts` | Off by default; Reels entry only by default, its nav item only, account detection unaffected, post links untouched; Explore and Create options; call buttons hidden, other thread buttons kept; Repost button only when chosen; Messages-only sidebar, Home covered with a named note, Open messages clicks Instagram's link, Show this page until the next navigation, Messages pages uncovered; off and pause restore everything |
| Reel limits | `tests/reel-limits.test.ts` | Weekend allowance; time and count limits, extra time; one count per reel, 14-day window; off by default; choice settings reject unlisted values and persist listed ones; visible time and distinct reels counted per account; no time while hidden or off Reels; counter, cover and paused videos at the time limit, videos kept paused; 5 more minutes, absent in strict mode; count limit; other pages uncovered; pause lifts everything; nothing without an account; exempt accounts' reels stop the clock and are not counted |
| Backup and restore | `tests/backup.test.ts` | Plain and encrypted round trips, nothing readable in an encrypted file, PBKDF2/AES-GCM parameters, missing and wrong passwords, tampered ciphertext, foreign files, newer versions, iteration bounds, unknown settings and unlisted choices dropped, merge rules, export and import between two browsers |
| Story tools | `tests/story-tools.test.ts` | Story, highlight and bare paths, clean links, srcset choice; button only on story pages; copy; download by the address's media id with the right name and completion status; highlight photo from the page without a request; blob: highlight video explained; mentions listed once and the answer shared with Download; hold a video story before its end once per item; pointer and key events kept from the viewer; per-action options; cleanup |
| Hidden words and accounts | `tests/content-filters.test.ts` | List normalization and bounds; whole-word matching in Latin and Cyrillic, # ignored, anywhere-matching for Japanese; lists deleted with their profile; author detection; empty lists inert; folding by word and by account with named notes; Show reveals without reaching Instagram and stays shown; live list edits and per-list options; per-profile lists and profile switch; reels option; stories tray items hidden; story viewer covered with Show and Skip (Next pressed), video kept still, option off; owners from tray items and paths; cleanup |
| Message templates | `tests/dm-templates.test.ts` | Template normalization (case and commas kept, bounds); one named button before the message box in conversations; profile templates listed and inserted without sending; save typed text, duplicates disabled; Alt+T; profile switch; cleanup |
| TheGram in Instagram's menu | `tests/instagram-menu.test.ts` | One entry after Settings when the menu renders, no duplicates; click asks the background to open the dashboard and never reaches Instagram; the profile's Edit profile link and page content ignored; cleanup |
| Follower analysis | `tests/follower-analysis.test.ts` | Page parsing; pagination with pauses and cursor; 429 pause and retry, stop after repeated limits; cancel and size cap keep partial results; comparison (non-followers, fans, new, lost); snapshot bound and per-account isolation; button on own profile only; nothing read before Scan; full scan with result lists and stored snapshot; Escape returns focus; cleanup |
| Reels auto-scroll | `tests/reel-autoscroll.test.ts` | Off by default; sponsored label; next reel after a loop, skipping sponsored; loop restart by seeking counted once; plays setting; user seeks, paused reels and other pages ignored; listeners released |
| Profile notes | `tests/profile-notes.test.ts` | Store rules and bounds; isolation and forget; dashboard address; dashboard card; `#notes:<name>`; closed-shadow note following edits; menu item; off, no account, stopped |
| Direct outside links | `tests/direct-links.test.ts`, `tests/query-within.test.ts` | Redirect forms; refusal of other hosts and schemes; tracking removal; off by default; rewrite and restore; later links; click fallback; ordinary links untouched; an element added on its own (bare tray button) still handled |
| Instagram font | `tests/instagram-font.test.ts` | Off by default; attribute and stylesheet; icons untouched; choice change; off and kill switch; catalog matches stacks |
| Focus schedules | `tests/focus-schedule.test.ts` | Always; work hours edges; overnight window; weekends; next edge; Messages-only switching on and off at the edge; other trims kept |
| Troubleshooting report | `tests/diagnostics-report.test.ts` | Browser naming; page kinds; report formatting; no-tab message; a live runtime's report without account name or address |
| App lock | `tests/app-lock.test.ts` | Lock rules and auto-lock; settings validation; no stored passcode; on, lock, unlock, off with the passcode only; watchers and expiry; Instagram hold, closed cover, media pause, restore; extension-page gate; dashboard section incl. passcode change |
| Gallery photo editor | `tests/gallery-crop.test.ts` | Rotated sizes; aspect fitting; clamping; moving; scaling around the centre; uncropped detection; copy names and output types |
| Gallery | `tests/gallery-store.test.ts`, `tests/gallery-text.test.ts` | Crypto (round trip, wrong key, tampering, fresh IV, check); ZIP (CRC-32, headers, central directory, names); import types and limits; account isolation and forget; protected storage unreadable; locked behavior; unlock; moves with re-encryption; tags and search; export skipping locked; deletion; import messages |
| Bounded scopes | `tests/bounded-scopes.test.ts` | For each feature alone and for all together: cleanups registered after 12 rounds of posts, reels and Home → Reels → Messages navigation equal those after 4 |
| Full-size photos | `tests/photo-viewer.test.ts` | Off by default; placement after Share; posts without photos; largest size without a request; focus return; carousel slide in view; video slide message; avatars and non-CDN addresses ignored; cleanup |
| Image viewer | `tests/image-viewer.test.ts`, `tests/profile-tools.test.ts` | Dialog naming and focus; zoom by buttons, keys and click within limits; focus kept inside when a button disables itself; panning bounds; Tab trap; Escape and backdrop; keys kept from Instagram; broken image; cleanup; "View profile picture" opens the full-size picture and returns focus |
| Open from the popup | `tests/urls.test.ts` (`openTarget`) | Handles; post, reel, profile and story links from any Instagram host; tracking removed; bare words, reserved paths, other sites, look-alike hosts and schemes refused |
| Watchlist | `tests/watchlist.test.ts` | Store (usernames, add limits, diffing, first check silent, missing and found, bounds, claims without needless writes, seen, isolation, forget), parsing of the new profile fields, section allow-list, eye button, first check without waiting for storage events, hourly visit check, notice and its actions, daily round pacing and immediate stop on 429, options off, cleanup, dashboard card |
| Start page | `tests/start-page.test.ts` | Fresh-visit rule (navigation type, plain `/`, time window); off by default; address replacement; link click without reload; missing-link fallback; profile and Saved wait for the account; once per page load across restarts; catalog choices match pages |
| Exact dates | `tests/exact-dates.test.ts` | Four formats; recent ages kept; unreadable dates ignored; off by default; text untouched; later posts; recycled `datetime` in both directions; TheGram elements skipped; exact restore on off and kill switch; observers released |
| Follower growth | `tests/growth-chart.test.ts` | Counts kept per scan past the three snapshots and merged with older snapshots; 200-scan bound; de-duplication; malformed entries; cleared with scans and on forgetting the account, per account; clean ticks, compact ticks from 10,000; signed change with date; single-scan state; keyboard reading with announcements; placement by time; table newest first; live update and clear in Your history |
| Dashboard "Your history" | `tests/history-section.test.ts` | No-account message; visits, Reels usage, follower analysis and downloads for the chosen account only; switching accounts; clear only after confirming; relative times |
| Quick access | `tests/quick-access.test.ts` | Favorites toggle and validation; recent list order, bound and recording from a switch; preset change lists; every preset value valid; one-write apply and reset; dashboard preset confirmation with count and status; favorite and recent rows |
| Not offered | `tests/not-offered.test.ts` | Searches for well-known left-out behaviors find their explanation; real settings are not crowded out; every listed id is classified in FEATURES.md |
| Chat backgrounds | `tests/chat-backgrounds.test.ts` | Conversation from the path; off by default; default background in conversations only; per-chat choice from the button, stored for the account; other chats keep the default; cleanup; the conversation pane rather than the inbox; only large dark opaque layers cleared (stubbed hit test and sizes); layers given back on "Instagram’s own", outside a chat and when off; hit-testing stops after the settle bound and resumes when a cleared layer is replaced; nothing drawn while Instagram is light, with the menu note; preset contrast and visible tint |
| Popup quick action | `tests/popup-quick-action.test.ts` | Ready, paused, disabled, no host access, not a post |
| P1 1b extensions (2026-12-09) | `tests/cheap-extensions.test.ts` | Clean feed suggested reels (posts and rows) and AI-labelled posts, captions mentioning the words untouched, later posts, off and kill switch; "Hide who you know" (recognition, facepile with avatars, "liked this" line, post kept, kill switch); sidebar order (list child, orders, notifications by icon, missing profile entry, off and pause); keyboard shortcuts (key map, typing targets, current video, play, mute, skip, on, off, kill switch); voice-message confirmation in chats only; Accent color rules, attribute, every color, off, kill switch, late sidebar tint, scopes |
| Live previews (2026-12-09) | `tests/live-previews.test.ts` | Accent, font, date and chat background previews follow values and say when off |
| Ghost mode additions (2026-12-09) | `tests/ghost-extras.test.ts` | Story owner, thread id, chat peer, tray owner; exceptions config; release request validation; shim keeps and sends held fetch (matched by id, once), XHR (method, headers, body), beacon (bound of 20, newest), nothing kept while off; exceptions for stories and chats (late chat header, live list edit, option off); Mark as read button (nothing held, sent, only this chat, removed off chat, absent when receipts not held or option off); read on reply (Send click, Enter, Shift+Enter ignored); chats opened shown as read per account; watched stories dimmed except exceptions, kill switch, scopes; Story tools Mark as seen and its absence when views are not held; move on after like and after a reply with text only |
| P1 1c features (2026-12-09) | `tests/larger-features.test.ts` | Chat tools (validation, Share dialog and usernames, hide and show a chat, inbox line and reveal, Share list hiding and pins, per account, no account, folded reels and Show, Notes row in Messages, off, kill switch, scopes); Find in lists (profile links, accents, rows, minimum size, named box, filtering, later rows, Escape and key isolation, cleanup); Follow requests log (bounds and order, button account on profiles and rows, header state, logging only when Requested, off by default, no account, ended note, accepted, Forget, warning off); Simplify Save and Share hiding (not in the sidebar) and Reels scroll lock (wheel, keys, typing, other pages, off); browser shortcuts (pause, Ghost mode for the last account's profile, dashboard, unknown) |
| Story archive and Notification history (2026-12-09) | `tests/archive-and-notifications.test.ts` | Own story saved once to my-stories and remembered across restarts; others' stories, off and no account never saved; failed saves retried later; notification text without ages, dedupe, bound of 500, search; panel by heading never the sidebar; off by default, rows loaded later, per account, last batch written on stop, nothing without an account |

Each of these behaviors was also checked by temporarily breaking it in the source and confirming the matching tests failed:

- click isolation
- observer delivery
- the centered-reel guard
- the Reels-route guard
- skipping DOM-watcher listeners removed during a flush (3 tests fail: the watcher test and two runtime tests)
- features waiting for the account (4 runtime tests fail once both guards are removed; removing only the first guard is caught by the stale-snapshot guard, so behavior is unchanged)
- the kill switch stopping account detection (2 runtime tests fail)
- rejecting page regions as the navigation bar (1 detection test fails)
- re-registering a forgotten open account (1 runtime test fails)
- ghost mode holding signals while settings are unknown (6 tests fail)
- ghost mode never treating a message frame as typing (1 test fails)
- ghost mode's idle hook releasing signals when off, paused or unloading (4 tests fail)
- the test wrapper's Vitest-path correction (every suite fails from a lower-case working directory)

Not covered by automated tests yet:

- the remaining distraction controls listed in PROGRESS.md
- the background script's wiring of the download manager to `browser.downloads` and `storage.session` (the manager itself is unit-tested), and real files on disk. The smoke page has no Instagram API, so downloads are not smoke-tested yet.
- performance under extended browsing
- dashboard profile management in a real browser (create, rename, delete, forget). It was rendered and screenshotted in Chrome only, in light and dark mode, with the rename form and delete confirmation open.
- the popup's "On this tab" label and its ghost mode "Held back on this tab" line. The message they rely on is smoke-tested, but the smoke harness opens the popup as its own tab, so the popup itself never shows an Instagram tab's status.

### Fixtures versus live verification

All fixture markup is synthetic and modeled on Instagram Web's structure. This includes the navigation bar used for account detection (`navBar()`) and the color variables used by OLED dark (`THEME_FIXTURE_CSS`). None of it was captured from instagram.com.
Fixture and smoke results show that TheGram behaves correctly **on that markup**. They do not show that live Instagram matches it.

## Installed-browser smoke test (synthetic page)

Run on 2026-12-07 against the packaged build directories. The synthetic page is served in Instagram's dark appearance with Instagram-like color variables, and shows one of two synthetic accounts (`smoke.alice`, `smoke.bob`) as signed in.

| Check | Chrome 156.0.8078.48 | Firefox 161.0.1 |
| --- | --- | --- |
| Installs from the build output | pass (`.output/chrome-mv3`, unpacked) | pass (`.output/firefox-mv3`, temporary add-on) |
| Popup renders, TheGram starts active | pass | pass |
| Content script adds one button per post, accessible name | pass | pass |
| Click copies; clipboard holds `https://www.instagram.com/p/SMOKE111/` | pass | pass |
| Kill switch by keyboard in popup: buttons and styles removed live, 0 TheGram nodes left | pass | pass |
| Kill switch: toolbar badge `OFF` | pass | pass |
| Kill switch: native Share control still receives clicks | pass | pass |
| Resume: buttons return live | pass | pass |
| Dashboard renders, `/` focuses search, typo search `reals` finds the reels option | pass | pass |
| Keyboard settings change removes post buttons live | pass | pass |
| Popup names the signed-in account (`@smoke.alice`) | pass | pass |
| Content script answers the popup's account message with the tab's account | pass | pass |
| Account switch (reload as `smoke.bob`): second account starts with its own defaults | pass | pass |
| Dashboard lists both accounts under Profiles and accounts | pass | pass |
| Account switch back: first account keeps its change | pass | pass |
| Popup profile menu: linking Alice to Bob's profile changes the tab live, and back | pass | pass |
| OLED dark (always on, Full OLED): dark grey surfaces and menus black; text and a light surface untouched | pass | pass |
| OLED dark: the dashboard shows "Always on" and no switch | pass | pass |
| TheGram dashboard is pure black | pass | pass |
| OLED dark: kill switch restores Instagram's colors live; resume reapplies | pass | pass |
| Ghost mode off (default): a story view (fetch), read receipt (XHR with header) and typing frame are sent | pass | pass |
| Ghost mode: popup switch by keyboard reaches the page-world script | pass | pass |
| Ghost mode on: none of the three reaches the network | pass | pass |
| Ghost mode on: Instagram's page gets 200s; an unrelated GraphQL request still goes out | pass | pass |
| Ghost mode: the tab reports 1 of each held back | pass | pass |
| Ghost mode: kill switch lets every signal through; resume holds again | pass | pass |
| Ghost mode turned off by keyboard: signals are sent again | pass | pass |
| Ghost button: on `<html>`, fixed, named, ghost mode off | pass | pass |
| Ghost button: Enter turns ghost mode on; signals stay off the network | pass | pass |
| Ghost button: count includes the signals just held back | pass | pass |
| Ghost button: chevron opens the panel with focus inside; Escape closes it | pass | pass |
| Ghost button: kill switch removes it; a click turns ghost mode off again | pass | pass |
| Clean feed: a sponsored post disappears by default | pass | pass |
| PRD check 6: turning Clean feed off by keyboard brings the post back; on hides it again | pass | pass |
| Fewer distractions: off by default; on by keyboard hides a like count but not a caption number; off shows it again | pass | pass |
| Video speed: the button on a synthetic reel changes its speed to 1.25× | pass | pass |
| Video speed: the button aligns 8 px to the left of the mute toggle and clears the reel caption and audio credit | pass | pass |
| Video controls (2026-12-08): named seek bar on the synthetic reel | pass | pass |
| Video controls: picture-in-picture button in the strip where the page may open it (both browsers report support) | pass | pass |
| Downloads: named button right after Share in a post | pass | pass |
| Downloads: a click makes exactly one media-info request; the harness's empty answer is explained; nothing is downloaded | pass | pass |
| Confirm actions: a like waits for "Like this post?" and happens once after confirming | pass | pass |
| Profile tools: on a synthetic profile page, the menu button opens a menu with the copy items | pass | pass |
| Profile tools: "12.5K" followers renders as "12,534" | pass | pass |
| TheGram in Instagram's menu: "TheGram settings" appears in an inserted More menu | pass | pass |
| Story tools: on a story page, a fixed named button opens Copy story link and Download story | pass | pass |
| Message templates: in a conversation, the button saves typed text as a template and the dashboard shows it | pass | pass |
| Hidden accounts: saving `@someone` in the dashboard folds their posts live; clearing the list brings them back | pass | pass |
| Simplify: turning it on hides the Reels entry in the sidebar; off brings it back | pass | pass |
| Follower analysis: on your own profile the dialog opens; Scan against the harness's empty answers stops with a message and shows no results | pass | pass |
| No console errors in popup or dashboard | pass | **not verifiable**: Puppeteer's WebDriver BiDi client receives no console events from Firefox extension pages (confirmed with a probe error) |
| Setting persists after browser restart | pass | **not run**: Firefox removes temporary add-ons and their storage at shutdown |

The packaged zips are archives of the same two directories. Installing from the zip files themselves was not exercised.

## UI audit

`scripts/ui-audit.mjs` (2026-12-07, Chrome 156.0.8078.48 and Firefox 161.0.1, headless, on the same synthetic Instagram pages as the smoke test; Instagram is never contacted).

**Surfaces checked:**
- the popup at 340px;
- the dashboard at 1280px and at 390px;
- App lock: the locked popup (audited) and the cover on Instagram (screenshot; its shadow root is closed) (added 2026-12-08);
- the Gallery page with five photos and one selected, at 1280px and 390px (added 2026-12-08; Firefox wide only);
- the image viewer open on a synthetic profile picture, zoomed (added 2026-12-08; screenshot `instagram-image-viewer.png`);
- the dashboard's Your history with six synthetic follower scans: both growth charts render, a tooltip reads the scan chosen with the arrow keys, and no tick, axis label or tooltip leaves the chart row (screenshot `dashboard-history-growth.png`, added 2026-12-08);
- TheGram's controls on Instagram: the feed with Fewer distractions on, the ghost panel open, a confirm question, and the Explore note.

**Checks:**
- **Accessible name:** every visible control has one, from its label, aria attributes, text or title.
- **Focus visible:** every Tab stop shows an outline or ring.
- **Focus not obscured** (WCAG 2.4.11): with Tab and Shift+Tab, nothing is drawn over the focused control's centre, and the dashboard's scroll padding is at least the sticky top bar's height.
- **Contrast** (WCAG AA): 4.5:1, or 3:1 for large text. The colour is composited over the real backgrounds, including opacity.
- **Target size** (WCAG 2.5.8): at least 24 × 24 px. Inline text links are excepted.
- **Overflow:** no horizontal page overflow.
- **Search:** "autoplya" finds the autoplay setting in the popup and the dashboard (typo tolerance).

**Found and fixed in this pass:**
- The popup's "Manage profiles and accounts" button was 177 × 19 px. Link buttons now have a 24px minimum height (`src/ui/base.css`).
- Scrolling to a card, or tabbing up to a control, could leave it under the dashboard's sticky top bar. Only category headings had a scroll margin. The page now has `scroll-padding-top`: 88px wide, and 168px narrow, where the bar measures 147px. The sticky nav uses the same value.
- In the narrow dashboard, section counts touched the section names ("Links and sharing1"). The nav links now have a gap.

**Results after the fixes:** 0 issues in both browsers.

| Surface | Chrome controls / text elements / Tab stops | Firefox |
| --- | --- | --- |
| Popup | 7 / 17 / 6 | 7 / 17 / not verifiable |
| Dashboard, wide | 45 / 151 / 51 | 45 / 151 / not verifiable |
| Dashboard, narrow | 45 / 151 / 51 | not verifiable |
| Feed, ghost panel, confirm question, Explore note | 4, 8, 6, 3 controls; all pass | 4, 8, 6, 3 controls; all pass, including the Explore button's focus ring |

**Harness limits (Firefox under WebDriver BiDi):**
- **Focus styles on extension pages cannot be observed.** Their document never gets system focus (`document.hasFocus()` is false), so `:focus` never matches. The audit reports this as not verifiable rather than as a pass. Both browsers use the same stylesheet, and Chrome passes. Manual check: Tab through the popup and dashboard in Firefox and confirm the lilac ring on every stop.
- **Extension pages cannot be resized** ("privileged scope"), so the narrow layout is checked in Chrome only.
- **Firefox does not run transitions in background tabs.** The audit therefore brings the Instagram tab to the front before the in-page checks, as a real user would have it.

**Not covered by the audit:**
- screen-reader announcements;
- `prefers-reduced-motion`;
- forced colours / Windows High Contrast;
- zoom to 200%;
- live instagram.com.

## Performance (synthetic)

**2026-12-09 (after P1 and P2), headless Chrome 156.0.8078.48.** This machine was under heavy load during the run (other applications running), so absolute times are about twice those of 2026-12-08: the paused mode's median round went from 27 to 49–54 ms and its layout time from 102 to 186–232 ms. Compare modes within the same run, not across days.

| Rounds | Mode | Median round | Worst round | Script | Layout | Heap growth | DOM nodes after | Event listeners after |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | Paused | 51 ms | 75 ms | 7 ms | 215 ms | 60 KB | 2,665 | 10 |
| 20 | Active, defaults | 72 ms | 127 ms | 231 ms | 250 ms | 371 KB | 3,442 | 133 |
| 20 | Active, 29 features on | 80 ms | 156 ms | 344 ms | 242 ms | 503 KB | 3,537 | 168 |
| 80 (before the fix below) | Active, defaults | 71 ms | 259 ms | 1,225 ms | 1,545 ms | 411 KB | 3,442 | 133 |
| 80 (before the fix below) | Active, 29 features on | 76 ms | 306 ms | 1,553 ms | 1,588 ms | 586 KB | 3,537 | 168 |

- Nodes and listeners are identical at 20 and 80 rounds in every mode, so nothing grows with use. There are 35 more listeners than on 2026-12-08 (133 against 98 with defaults); they are document-level and constant, and at least part of them belong to features and options on by default since then (Chat tools, Find in lists, keyboard shortcuts). Which listener belongs to which feature was not counted.
- **Found and fixed (P3):** turning off the five features added in P1 did not lower script time, but turning off Downloads or Copy clean link did. Their button placement read layout (`getBoundingClientRect`, `getComputedStyle`) right after inserting the previous post's button, forcing one layout per post. Placement now reads every post's row first and inserts afterwards (`isRailColumn` and `applyRail` in `src/instagram/media.ts`). In the same run before and after, the worst round with defaults fell from 215–273 ms to 127–137 ms and layout time from 347–543 ms to 237–250 ms; with every feature on, the worst round fell from 271–306 ms to 156–187 ms.
- Chat tools and Notification history also skip their per-batch work when there is nothing to do (no hidden chat or pin, no "Notifications" text in the added content).

**2026-12-08:**

Run 2026-12-08 with `npm run perf` in headless Chrome 156 on this Windows machine. Each mode ran twice; the table shows the first run of each. Instagram was not contacted.

**Workload, per round:**
- append 25 feed posts (every fifth a video) and 3 reel players with captions;
- scroll to the bottom;
- navigate `/` → `/reels/` → `/direct/inbox/` → `/`, with `<main>` re-rendered each time (client-side navigation with recycled DOM).

Metrics come from Chrome's `Performance.getMetrics`, after a forced garbage collection.

| Rounds | Mode | Total | Median round | Worst round | Script | Layout | Heap growth | DOM nodes after | Event listeners after |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | Paused (no features) | 578 ms | 27 ms | 39 ms | 9 ms | 102 ms | 66 KB | 2,663 | 5 |
| 20 | Active, default settings | 874 ms | 43 ms | 60 ms | 107 ms | 114 ms | 292 KB | 3,426 | 98 |
| 40 | Paused (no features) | 1,128 ms | 27 ms | 43 ms | 3 ms | 196 ms | 70 KB | 2,663 | 5 |
| 40 | Active, default settings | 1,818 ms | 46 ms | 69 ms | 196 ms | 240 ms | 311 KB | 3,426 | 98 |

**Every feature on (added 2026-12-08, after Start page, Exact dates, Watchlist and Full-size photos):** `npm run perf` now also runs an "everything on" mode, with 22 features on; Start page and Reels auto-scroll stay off because they navigate or scroll on their own. `PERF_MODES=all` runs only that mode. `PERF_EXCLUDE` and `PERF_OFF` leave features at their defaults or turn them off, for bisecting. `PERF_SNAPSHOT=<prefix>` saves a heap snapshot after the workload.

| Rounds | Mode | Total | Median round | Worst round | Script | Heap growth | DOM nodes after | Event listeners after |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 20 | Active, default settings | 888 ms | 46 ms | 71 ms | 118 ms | 293 KB | 3,426 | 98 |
| 20 | Active, 22 features on | 1,001 ms | 46 ms | 88 ms | 159 ms | 382 KB | 3,504 | 129 |
| 40 | Active, 22 features on | 2,145 ms | 58 ms | 110 ms | 287 ms | 418 KB | 3,504 | 129 |
| 80 | Active, default settings | 3,594 ms | 44 ms | 72 ms | 295 ms | 352 KB | 3,426 | 98 |
| 80 | Active, 22 features on | 4,236 ms | 49 ms | 129 ms | 566 ms | 468 KB | 3,504 | 129 |

- With every feature on, the median round is within a few milliseconds of the defaults, and script time is about 2–3 ms more per round.
- Nodes and listeners are identical at 20, 40 and 80 rounds.
- The heap still grew by about 1 KB per round. Bisecting found almost no growth with every feature off (105 KB at 20 rounds, 118 KB at 80) and growth spread across unrelated features. Heap snapshots at 20 and 80 rounds showed every feature's registered cleanups unchanged (for example Video controls 28, Ghost button 20, Watchlist 6). The JS-side difference was mainly compiled code (about 105 KB), as V8 optimizes more functions over a longer run. The rest of the difference was Blink's per-element data for the workload's unique markup, which is native memory outside this figure.
- The search found one real unbounded collection, though not one this workload reaches: Video speed kept every video it had sped up, including ones Instagram had removed, whenever the speed was not 1×. It now lets removed videos go.
- `tests/bounded-scopes.test.ts` now asserts that no feature, alone or with all the others, registers more cleanups as posts arrive and the page navigates.

**What this shows on the synthetic page:**
- TheGram adds about 5 ms of script and about 16 ms of median time per round of 28 new posts and reels and 3 navigations.
- Event listeners (98) and DOM nodes (3,426) are the same after 20 and 40 rounds, so neither grows with use. Listeners are document-level delegation, not per post.
- Heap growth stays at about 0.3 MB as rounds double, with no growth proportional to use.
- The second run of each mode matched within a few milliseconds.

**What it does not show:**
- live Instagram, whose DOM is far larger;
- scrolling frame rate;
- extended reel playback or parallel downloads;
- Firefox.

These remain PRD check 8's live part.

## PRD core release acceptance checks

**Status as of 2026-12-09 (PLANS.md P4), version 0.1.0.** Artifacts: `.output/thegram-0.1.0-chrome.zip` (220.0 kB) and `.output/thegram-0.1.0-firefox.zip` (220.1 kB), rebuilt and re-tested after the review fixes, each unpacked into a new folder and installed in a new, clean browser profile (`SMOKE_CHROME_EXTENSION` and `SMOKE_FIREFOX_EXTENSION`). Browsers: headless Chrome 156.0.8078.48 and headless Firefox 161.0.1. "Synthetic" means the smoke test's fixture pages, not instagram.com. Live results are a separate column, and none exist yet.

| # | Check | Chrome (packaged, synthetic) | Firefox (packaged, synthetic) | Live instagram.com |
| --- | --- | --- | --- | --- |
| 1 | Clean install; popup and dashboard open without errors | pass: installs from the zip's contents, popup and dashboard render, no console or page errors | pass with a limit: installs as a temporary add-on, popup and dashboard render; this harness cannot read Firefox's extension-page console, so the Browser Console check stays manual | Firefox pass (2026-12-11: from the store zip, no TheGram errors in the Browser Console); Chrome pending |
| 2 | Keyboard settings change takes effect and persists after a restart | pass: keyboard change removes post buttons live; the setting survives a browser restart | effect pass; restart persistence pending (temporary add-ons are removed on restart; needs a signed build) | Firefox effect pass (2026-12-11, keyboard only); restart persistence pending in Firefox (signed build) and live in Chrome |
| 3 | Feed → reels → messages without duplicate controls or stale actions | pass: three rounds of client-side navigation leave one control per post, none left over, and the action looks up the post now shown | pass (same step) | Chrome pass (2026-12-11, three rounds); Firefox pass (2026-12-11, three rounds) |
| 4 | Account switch keeps settings and history isolated | pass: settings follow each account; per-account history is fixture-tested | pass (same) | pending |
| 5 | Permitted download, completion, cancellation or failure recovery | partial: the button, destination menu, media lookup and Save to Gallery (a synthetic file into the real IndexedDB) pass; completion, cancel, retry and failure are fixture-tested; a real file from Instagram's CDN cannot be fetched offline | partial (same) | Chrome pass (2026-12-10/11: completion, cancel, failure message and recovery); Firefox pass (2026-12-11: completion, cancel; a .heic naming bug fixed) |
| 6 | Feed filter on and off restores content | pass: Clean feed's sponsored post, and "Hide posts marked as AI", hide and return live | pass (same) | Chrome pass (2026-12-11, Fewer distractions counts); Firefox pass (2026-12-11, same) |
| 7 | Kill switch removes controls; native interactions still work | pass: controls, styles and OLED colors go, Instagram's Share still receives clicks, ghost mode releases | pass (same) | Chrome pass (2026-12-11, real popup); Firefox pass (2026-12-11, real popup, 39 → 0 → 39 nodes) |
| 8 | Extended browsing with and without the extension; scrolling and observer counts | synthetic: nodes and listeners identical at 20 and 80 rounds; a forced-layout cost found and fixed (see "Performance (synthetic)"); frame rate not measured | not run: `scripts/perf.mjs` reads Chrome's DevTools metrics, which Firefox's WebDriver BiDi does not offer | pending |

**Other P4 items:**
- `npm run typecheck`, `npm test` (757), `npm run lint:firefox` (0 errors), `npm run ui-audit` (0 errors in both), `npm run perf`: pass on 2026-12-09.
- Permissions: `storage`, `downloads`, `https://www.instagram.com/*`, `https://*.cdninstagram.com/*`, `https://*.fbcdn.net/*`, each justified in ARCHITECTURE.md ("Permissions") and used. Nothing added in P1. The source has no cookie access, no `eval`, `new Function` or remote scripts; remote addresses appear only in comments. Diagnostic warnings of the new features carry no content.
- Store material: PRIVACY.md, CHANGELOG.md (with "Not verified yet"), `docs/store/listing.md` (descriptions, single purpose, permission justifications, data usage, reviewer notes), six 1280×800 screenshots from synthetic pages in `docs/store/screenshots/`, icons at 16, 32, 48, 96 and 128 px, the sources zip and README build steps for reviewers.
- **Blocked:** a signed Firefox build. Signing on addons.mozilla.org needs the owner's AMO account and API keys, and it is an outward-facing submission. Firefox restart persistence (check 2) waits for it.

**Release readiness: not ready.** Every check on synthetic pages passes or is recorded as partial with the reason. Live (2026-12-11): checks 3, 5, 6 and 7 pass in both browsers; 1 passes in Firefox; 2's effect passes in Firefox. Still to do: 1 and 2 live in Chrome, 2's restart persistence in Firefox (signed build), 4 in both (a second account), 8 in both.

## Known issues

- **Open 2026-12-10: one unidentified flaky unit test.** `npm test` reported "1 failed | 774 passed" once, on the first run of the day straight after `npm run typecheck`; the next 25 runs passed (775 of 775). The failing test's name was not captured. If it recurs, run `npm test -- --reporter=verbose` and record the name here before re-running. (Running `npx vitest run` directly makes every suite fail with "Vitest failed to find the runner"; that is the drive-letter problem below, not this flake. Use `npm test`.)
- `getComputedStyle(...).position` is empty, not `static`, in happy-dom for elements without a set position, so fixture DOM that relies on a static wrapper must set `position: static` explicitly (`tests/video-anchor.test.ts`).

- **Resolved 2026-12-07: Vitest sometimes ran no tests.** Every suite failed before running, 7 of about 65 runs, then constantly. The cause was a lower-case drive letter in the Vitest CLI path; see "Notes on running tests". If it ever recurs, check every path in the failing command for a lower-case drive letter.
- `npm audit` reports 3 moderate advisories in `minimatch` via `web-ext` 10.9.0 → `multimatch`. `web-ext` is a dev-only lint tool. Nothing from it ships in the extension packages.
- On Windows, `npm ci` once failed with `EBUSY: resource busy or locked, rmdir node_modulesast-uri` after partly deleting `node_modules`. An immediate retry succeeded. If it happens, close editors or tools watching `node_modules` and retry.
- The smoke test opens a fresh popup page for each kill-switch toggle, because Firefox's WebDriver BiDi cannot activate a tab showing an extension page. For the same reason, once a step brings the Instagram tab to the front, keyboard input no longer reaches the dashboard tab in Firefox: steps that only need a click use page scripts instead of `front(instagram)`.
- happy-dom does not inherit CSS custom properties to descendants. The OLED dark module reads variables from `<body>` (correct in browsers) and falls back to `<html>`, so fixture tests can use real stylesheets. The smoke test confirms the cascade in both real browsers.

## Outstanding live checks

**First live report (2026-12-07, Chrome):** the ghost button was broken on Instagram's icon rail (a wide, cut-off pill) and the screen flickered. Fixes are in (see FEATURES.md `privacy.ghost-button` and `theme.oled`). Re-checking them live comes first.

These need a signed-in Instagram account in each browser, and two accounts for item 3.

1. All "Remaining manual checks" in FEATURES.md for `links.copy-clean-link`, `core.kill-switch`, `core.account-isolation`, `privacy.ghost-mode`, `privacy.ghost-button`, `filter.clean-feed`, `filter.distractions`, `reels.playback-speed`, `reels.video-controls`, `dl.posts`, `profile.tools`, `confirm.actions` and `theme.oled`, in Chrome and Firefox. Ghost mode needs a second account on another device to confirm what others see.
2. Compare live markup with `tests/fixtures/instagram.ts`:
   - article structure, Like/Share labels, timestamp permalink and Reels item structure;
   - where Instagram prints like and view counts, the `liked_by` link, the stories tray items and the Explore page's `main`;
   - whether the search panel shows trending searches or suggestions, and whether comment lists carry sponsored posts (to classify the three unassessed rows);
   - the navigation bar: Explore and Reels links and the profile link with an `img`, in the wide and narrow layouts;
   - which `THEME_VARIABLES` Instagram defines in dark mode, and their formats;
   - the story-seen, read-receipt and typing requests and frames in `src/instagram/signals.ts`, including any sent from Instagram's SharedWorker;
   - the media-info and web_profile_info endpoints and field names in `MEDIA_API` and `src/instagram/media-api.ts` (open a post and a profile with the Network panel and compare);
   - the profile header: username element, count titles, and where the Follow and Message buttons sit;
   - the friendships endpoints and their `users`, `pk`, `username` and `next_max_id` fields (Follower analysis), on a small account;
   - web_profile_info's `bio_links`, `pronouns`, `is_private` and `external_url` (Watchlist), and whether the picture's file name stays the same across answers while the picture is unchanged;
   - whether times are `<time datetime>` on the feed, post pages, comments and Messages (Exact dates);
   - whether `/?variant=following` and `/?variant=favorites` still open those feeds (Start page).

   Update `src/instagram/selectors.ts` and the fixtures together.
3. PRD check 4 on instagram.com: switch accounts with Instagram's own account switcher and confirm settings stay with each account.
4. Firefox: open the Browser Console (Ctrl+Shift+J) with the popup and dashboard open and confirm no TheGram errors. In the same session, Tab through the popup and the dashboard and confirm the lilac focus ring on every stop (the UI audit cannot observe focus in Firefox), and narrow the dashboard window below 760px to check the wrapped layout.
5. Firefox: install a signed build (AMO unlisted signing) or use Developer Edition with `xpinstall.signatures.required=false`. Change a setting, restart and confirm it persisted.
6. PRD checks 3, 7 and 8 on instagram.com in both browsers.
7. Features and options added 2026-12-09 (P1), each fixture-tested only. Every "Remaining manual checks" line in FEATURES.md for `theme.accent`, `theme.live-previews`, `dm.chat-tools`, `profile.list-filter`, `profile.follow-requests`, `notif.history`, `adv.keyboard-shortcuts`, and the 2026-12-09 additions to `privacy.ghost-mode`, `stories.tools`, `filter.clean-feed`, `filter.distractions`, `nav.simplify`, `reels.video-controls` and `confirm.actions`. Most important: whether Instagram's mark-read and story-seen requests carry the thread and media ids that "Mark as read" and "Mark as seen" match on (Network panel, with Ghost mode on); and whether the sidebar and Share list are flex containers (Sidebar order, pinned people).
8. Done on 2026-12-09 in Chrome for the feed, a profile, the inbox and one chat (see "Results by layer"); still to do there: Reels, the story viewer, Notifications, the Share dialog, downloads, and everything in Firefox. The quickest first look (2026-12-09): with TheGram on, open the feed, a reel, a profile, Messages, a chat, a story and the Notifications panel on instagram.com, then copy the dashboard's Troubleshooting report. Each tab's "Page structure" section counts what every selector and label matches, with no names, addresses or text, so it can be shared. A 0 where the page clearly has the thing (for example `label "Sponsored": 0` beside a sponsored post) names the selector to fix.
9. Rows marked "not assessed, needs a live look" in FEATURES.md (29 on 2026-12-09): look at Instagram Web for each and either add the label to `src/instagram/selectors.ts` or move the row to "Dropped" with the reason.
