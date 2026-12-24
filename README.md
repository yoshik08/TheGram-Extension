<p align="center">
  <a href="#get-started"><img src="docs/readme/hero.svg" width="100%" alt="TheGram: Instagram Web, with switches. Sponsored posts, suggestions, like counts and the stories tray leave the feed one after another, and the page turns true black"></a>
</p>

<h1 align="center">TheGram</h1>

<p align="center">
  <img alt="Chrome and Firefox" src="https://img.shields.io/badge/Chrome%20%7C%20Firefox-desktop-f5f5f7?style=for-the-badge&labelColor=1c1c1e">
  <img alt="Manifest V3" src="https://img.shields.io/badge/Manifest-V3-f5f5f7?style=for-the-badge&labelColor=1c1c1e">
  <img alt="Free, no account" src="https://img.shields.io/badge/price-free-f5f5f7?style=for-the-badge&labelColor=1c1c1e">
  <a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/license-MIT-f5f5f7?style=for-the-badge&labelColor=1c1c1e"></a>
  <img alt="Early development" src="https://img.shields.io/badge/status-1.0.3-ffe366?style=for-the-badge&labelColor=1c1c1e">
</p>

<p align="center">
  <a href="#get-started"><b>Get started</b></a>
  &nbsp;·&nbsp;
  <a href="#features">Features</a>
  &nbsp;·&nbsp;
  <a href="#faq">FAQ</a>
  &nbsp;·&nbsp;
  <a href="#limits">Limits</a>
  &nbsp;·&nbsp;
  <a href="#build-from-source">Build from source</a>
</p>

**TheGram is a free, open source browser extension that customizes Instagram Web in the session you are already signed in to.** Ghost mode, a cleaner feed, downloads into a per-author folder, a private Gallery, video controls, Reel limits and more, all in one place, for Chrome and Firefox on the desktop.

There is no TheGram account, no backend, no subscription, no analytics and no remote code. It never asks for your Instagram password and never reads your cookies. Everything it keeps stays in your browser profile, separately for each Instagram account you use.

> **Status: early development.** Every feature below works in Chrome and Firefox on test pages and passes 802 automated tests. On live instagram.com, **only part has been checked, and only in Chrome**: the feed, a profile, the inbox and a chat, OLED dark, Save to Gallery and Profile tools. Reels, stories, Notifications, Ghost mode as others see it, and everything in Firefox are not checked live yet, so expect rough edges, and check ghost mode with a second account before you rely on it. [TESTING.md](TESTING.md) lists exactly what was and was not checked.

<table>
  <tr><td><b>Platform</b></td><td>Desktop Chrome and Desktop Firefox 140 or later, both Manifest V3</td></tr>
  <tr><td><b>Price</b></td><td>Free and MIT-licensed. No ads, no telemetry, no account</td></tr>
  <tr><td><b>Needs</b></td><td>Instagram open and signed in, in the same browser. TheGram works on the page you are already using</td></tr>
  <tr><td><b>Your data</b></td><td>Settings, history and the Gallery live in this browser profile, isolated per Instagram account. Nothing is uploaded</td></tr>
  <tr><td><b>Permissions</b></td><td><code>storage</code>, <code>downloads</code>, and access to instagram.com and Instagram's media hosts. Nothing else</td></tr>
  <tr><td><b>Install</b></td><td>From the build output for now: see <a href="#get-started">Get started</a>. Store listings come after live verification</td></tr>
  <tr><td><b>Tested on</b></td><td>Chrome 156 and Firefox 161 against synthetic Instagram pages. Live Instagram: part of it, in Chrome only</td></tr>
</table>

<p align="center">
  <img src="docs/readme/controls.svg" width="100%" alt="TheGram's controls beside a post: a clean link button, a download button with its menu (download locally, or save to Gallery), and the ghost button in the sidebar">
</p>

## Why TheGram

- **Local, per account.** Each Instagram account gets its own settings profile, history and Gallery. Switching accounts switches everything, and nothing leaks across.
- **Controls where you need them.** Actions sit beside the post, reel, story or chat they act on, and each one can be switched off separately. The popup holds the pause switch, search and your favorites.
- **Honest about limits.** A feature that Instagram Web cannot support, or that would defeat someone else's privacy choices, says so in the interface and in [COMPATIBILITY.md](COMPATIBILITY.md) instead of showing a switch that does nothing.
- **Off means off.** Turning a feature off, switching accounts or pressing the global pause switch removes its controls and releases its listeners and pending work at once. A missing control or a failed module leaves Instagram and the rest of TheGram working.
- **Built to be fixed.** Selectors, navigation and media discovery live in one place, so a change in Instagram's layout is a one-file fix.

## Features

Every feature has its own switch, and most have options. Features marked *off by default* are opt-in. Open a group to read about each one.

<details>
<summary><b>Privacy</b>: Ghost mode, app lock, direct outside links, copy clean link, confirm actions</summary>

- **Ghost mode** *(off by default)*. Stops this browser from telling others that you viewed their story, read their messages or are typing, each separately, plus an option to stop Instagram saving what you open from search to its Recent list. The popup and the **ghost button** in Instagram's sidebar show what was held back on the current tab. It cannot hide everything: see [COMPATIBILITY.md](COMPATIBILITY.md#ghost-mode). When you choose, **Mark as seen** (in Story tools) and **Mark as read** (in a chat) send the one signal TheGram held back, and lists of people can still see your views and read receipts.
- **App lock** *(off by default)*. A passcode covers Instagram and TheGram's own pages until you enter it, right on the lock screen or in the popup. The passcode box on Instagram belongs to TheGram, so Instagram's page cannot read it. It locks on browser start, on demand and after a time you choose. It hides Instagram from people nearby. It does not protect your account.
- **Direct outside links** *(off by default)*. Links to other sites skip Instagram's click-recording redirect and lose tracking tags.
- **Copy clean link.** A button after Share copies `instagram.com/p/…` or `/reel/…` without `igsh` and `utm_source`.
- **Confirm actions** *(off by default)*. A small question beside the button asks before a like, follow, unfollow, story like, repost, call, comment or accepted follow request.

</details>

<details>
<summary><b>Feed and filtering</b>: Clean feed, fewer distractions, hidden words and accounts, simplify Instagram</summary>

- **Clean feed.** Removes sponsored posts, suggested posts and reels, "Suggested for you" lists and Meta AI prompts, and optionally posts Instagram labels "AI info". Optionally the Threads links, live broadcasts in the tray and the blur over sensitive posts. Turning it off brings everything back.
- **Fewer distractions** *(off by default)*. Hides like and view counts, stops feed videos autoplaying, and can hide the stories tray, the whole Home feed, the Explore grid, profile highlights and "Followed by …" lines. A button shows each once.
- **Hidden words and accounts.** Fold posts and reels that match words or accounts, hide those accounts' stories, and fold posts above or below a like count. Lists are per profile and included in backups.
- **Simplify Instagram** *(off by default)*. Hides the Reels, Explore and Create entries, the Repost, Save and Share buttons and chat call buttons, reorders the sidebar, and can lock scrolling in Reels. Messages-only mode keeps just messages, your profile and More, and can follow a schedule.

</details>

<details>
<summary><b>Reels and video</b>: Video speed, video controls, reels auto-scroll, reel limits</summary>

- **Video speed.** A speed button beside the mute button on every video, reel and story: 1×, 1.25×, 1.5×, 2×, 0.5×. Remembered per account.
- **Video controls.** Keyboard shortcuts (K pause, M mute, J and L skip 5 seconds), a seek bar along the bottom of every video, picture-in-picture where the browser allows it, and optionally every new video starting muted, the posting date on each reel, and **the song on each reel** (the credit Instagram gives it, with a click to copy the name).
- **Reels auto-scroll** *(off by default)*. In the Reels viewer only, moves to the next reel after the current one has played once, twice or three times, skipping sponsored reels. Pausing stops it, and it does nothing on any other page.
- **Reel limits** *(off by default)*. A daily allowance by time and/or by number of reels, with a weekend allowance, exempt accounts, an optional strict mode, and two weeks of usage history.

</details>

<details>
<summary><b>Downloads and Gallery</b>: Downloads, gallery, full-size photos</summary>

- **Downloads.** Posts, reels, carousels, stories, highlight covers, profile pictures, voice messages and reel audio. Choose **Download locally** or **Save to Gallery**. Files go to `TheGram/<username>/` by default, with other naming patterns available, a retrying background download manager and progress on the button.
- **Gallery.** Your own photos, videos and audio, kept in this browser per Instagram account: collections (a **collection per author** is made automatically when you save from Instagram), tags, search, a viewer, ZIP export, crop and rotate, and passcode-encrypted protected collections. Nothing is uploaded.
- **Full-size photos.** A button opens a post's photo in full size with zoom, without a download or a request.

</details>

<details>
<summary><b>Profiles and analysis</b>: Profile tools, follower analysis, find in lists, follow requests log, watchlist</summary>

- **Profile tools.** Copy a username, link, name or bio; view or download the full-size picture; exact follower counts; "Follows you"; likes, comments and dates on grid posts; and bulk download of the last 12, 50 or all posts (read slowly, up to 500) or the last 50 tagged posts.
- **Follower analysis.** Press Scan on your own profile to see who does not follow you back, who you do not follow back, and new or lost followers since the last scan, with growth charts. It only reads. It never follows or unfollows anyone.
- **Find in lists.** A search box above followers, following, likes and story viewer lists.
- **Follow requests log** and **Notification history** *(off by default)*. A private list of the requests you send, with a note when one is no longer pending, and the notifications you have seen, searchable in the dashboard.
- **Watchlist** *(off by default)* and **Private profile notes.** Watch profiles you choose for changes to name, bio, links, pronouns, privacy or picture, checked gently while Instagram is open. Keep a private note per profile, written in the dashboard.

</details>

<details>
<summary><b>Messages</b>: Message templates, chat tools, chat backgrounds, story tools</summary>

- **Message templates.** Saved replies inserted from a button or Alt+T without sending.
- **Chat tools.** Hide chosen chats from your inbox and the Share list (in this browser only), pin people to the top of the Share list, fold reels people send you, and hide the Notes row.
- **Chat backgrounds** *(off by default)*. Pure black or a quiet gradient, for all chats or one. Only you see it.
- **Story tools.** Copy a story's link, download it, or open the accounts it mentions, from a button in the corner of the viewer. Video stories can wait at their end, the viewer can move on after a like or reply, and your own stories can be kept in your Gallery.

</details>

<details>
<summary><b>Appearance and settings</b>: OLED dark, accent color, instagram font, exact dates, start page, dashboard, profiles, backup and restore, troubleshooting report</summary>

- **OLED dark.** Turns Instagram's dark mode true black, menus and dialogs included. Always on once Instagram's dark mode is on.
- **Accent color** *(off by default)*. Your color for Instagram's buttons, links and, optionally, sidebar icons.
- **Instagram font, exact dates, start page** *(off by default)*. Another installed font, "Dec 5, 2026" instead of "3d", and Instagram opening on the page you choose.
- **Dashboard.** Searchable settings with typo-tolerant search, plain-language explanations, keyboard navigation, presets (Private browsing, Focus, Clean feed only), favorites, recently changed settings and compatibility notes, and live previews of appearance choices. Designed to feel like part of Instagram: Instagram's dark palette on true black, Apple-clean layout, and Attenly's Geist and Archivo typefaces, bundled with the extension.
- **Profiles, backup and restore.** Multiple settings profiles linked to accounts, encrypted or plain backups, and merging a backup into another computer. History is never included.
- **Troubleshooting report.** A report with versions and feature health, and no account names, addresses or page content, that you can attach to an issue.

</details>

The complete inventory and the verification status of every feature are in [FEATURES.md](FEATURES.md).

<p align="center">
  <img src="docs/readme/search.svg" width="100%" alt="The dashboard: acent colr is typed into the search, and three settings about the accent color are found">
</p>
<p align="center">
  <img src="docs/screenshots/popup.png" alt="The toolbar popup with the pause switch, search, quick actions and ghost mode" width="49%">
  <img src="docs/screenshots/gallery.png" alt="The Gallery: collections on the left, files as cards with big thumbnails" width="49%">
</p>

<sub>Screenshots use TheGram's synthetic test pages and data, so names and files are made up. The feed at the top of this page is drawn.</sub>

## Get started

TheGram is not in the extension stores yet. Build it once, then load the output.

**1. Build.** You need [Node.js](https://nodejs.org/) 22.12 or later (or 24, or 26 and later) and npm.

```sh
git clone https://github.com/yoshik08/TheGram-Extension.git
cd TheGram-Extension
npm ci
npm run package
```

That writes unpacked builds to `.output/chrome-mv3/` and `.output/firefox-mv3/`, and zips beside them.

### Chrome

1. Open `chrome://extensions` and turn on **Developer mode** (top right).
2. Click **Load unpacked** and choose the `.output/chrome-mv3` folder.
3. Pin TheGram from the puzzle-piece menu.
4. Reload any open Instagram tabs.

To update, rebuild and click the reload icon on the TheGram card.

### Firefox (desktop, version 140 or later)

**To try it** (removed when Firefox closes):

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on…** and choose `.output/firefox-mv3/manifest.json`.

**To keep it**, Firefox release builds only keep signed add-ons. Sign `thegram-1.0.3-firefox.zip` through addons.mozilla.org (an unlisted submission stays private; upload `thegram-1.0.3-sources.zip` when it asks for sources), or use Firefox Developer Edition or Nightly with `xpinstall.signatures.required` set to `false` in `about:config`.

After installing, open about:addons → TheGram → **Permissions** and make sure access to `www.instagram.com` is allowed. TheGram cannot work without it, and the popup offers an **Allow on instagram.com** button when it is missing.

### Building from source (add-on reviewers)

The sources zip (`thegram-1.0.3-sources.zip`) holds everything needed. With Node.js 26.13.0 and npm 11.20.0 (any Node 22.12+ works):

```sh
npm ci
npm run build:firefox   # or build:chrome
```

The output is `.output/firefox-mv3/` (or `.output/chrome-mv3/`). The code is TypeScript bundled by WXT and Vite, with no remote code. Checks: `npm run typecheck`, `npm test`, `npm run lint:firefox`.

### Using it

- **On instagram.com**, controls appear beside what they act on: a link button after Share, a download button, a speed button beside mute, a seek bar under videos, and the ghost button above More in the sidebar. Tab to a control and press Enter to use it.
- **The toolbar popup** has the pause switch for everything, the current Instagram account and its settings profile, quick actions (copy the current link, ghost mode), and a search box that tolerates typos. Paste an Instagram link or type `@username` there to open it without tracking tags.
- **The dashboard** (the popup's *All settings*) has every setting with its explanation and how well each browser supports it. Press `/` to search.
- **Keyboard shortcuts:** Alt+Shift+P pauses or resumes TheGram, Alt+Shift+G turns Ghost mode on or off. Change them in `chrome://extensions/shortcuts` or Firefox's *Manage Extension Shortcuts*.

## Privacy, changes and store material

- [PRIVACY.md](PRIVACY.md): what TheGram stores (only in your browser), the requests it makes (only to Instagram and its media servers), and what it never does.
- [CHANGELOG.md](CHANGELOG.md): what is in each version, and what is not verified yet.
- [docs/store/](docs/store/listing.md): store descriptions, permission justifications and screenshots made from synthetic pages (`npm run screenshots`).
- [docs/store/SUBMIT.md](docs/store/SUBMIT.md): how to submit to the Chrome Web Store and addons.mozilla.org, and what still gates a release.

## FAQ

<details>
<summary><b>Does it work with my Instagram account without logging in somewhere else?</b></summary>

Yes. TheGram runs inside the Instagram tab you already have open. It has no login of its own and never sees your password or cookies.

</details>

<details>
<summary><b>Is it safe? Can Instagram ban me?</b></summary>

TheGram never likes, follows, comments or messages for you. It does make read requests to Instagram's web endpoints in your session for downloads, follower scans and the watchlist, one at a time, slowly, only on request or while Instagram is open, and it backs off when Instagram says to slow down. Instagram's terms restrict unofficial tools, so use it at your own risk.

</details>

<details>
<summary><b>Does ghost mode really hide me?</b></summary>

It holds back the signals that tell others you viewed a story, read a message or were typing, from this browser. It has **not** been checked against a second account on live Instagram, and it cannot hide everything (for example, anything you do on another device). Read [COMPATIBILITY.md](COMPATIBILITY.md#ghost-mode) before relying on it.

</details>

<details>
<summary><b>Can it recognize a song that has no credit?</b></summary>

No. It shows the song or original sound Instagram names for the reel. Recognizing uncredited audio needs a recognition service or a fingerprint database, and TheGram sends nothing to third parties.

</details>

<details>
<summary><b>Can it open view-once messages without the sender knowing?</b></summary>

No, and it will not. View-once and disappearing media carry the sender's choice that they vanish and that they will know when it is opened. TheGram does not defeat that. See [COMPATIBILITY.md](COMPATIBILITY.md#disappearing-and-view-once-media).

</details>

<details>
<summary><b>Does it work on a phone or in Firefox for Android?</b></summary>

No. TheGram targets desktop Chrome and Firefox.

</details>

<details>
<summary><b>Does it send my data anywhere?</b></summary>

No. There is no telemetry and no backend. Besides Instagram itself, the only thing it fetches is Instagram's own media files, when you download or save to the Gallery.

</details>

<details>
<summary><b>Why is some text English only?</b></summary>

Controls that find buttons by their label (Like, Share, Repost…) currently match English labels. Localization is planned.

</details>

## Limits

- **Live Instagram is only partly verified, and only in Chrome.** Many selectors, labels and request shapes are still modeled. The live checks so far found layout problems that were then fixed, and more are likely. The checks still owed are listed in [TESTING.md](TESTING.md#outstanding-live-checks).
- **Behaviors Instagram Web cannot support** (app gestures, iOS integrations, haptics, app icons, device identifiers, screenshot detection) are not offered. About seventy are listed with reasons in [COMPATIBILITY.md](COMPATIBILITY.md).
- **Behaviors that defeat other people's privacy choices** (view-once and disappearing media, keeping unsent messages, revealing hidden poll answers, call recording) are declined on purpose.
- **Firefox needs a signed build to stay installed** across restarts.
- **Bulk downloads** stop at 500 posts and read about 12 posts every 3 seconds.
- A local change such as hiding a count or a post changes only what you see. It is not a privacy guarantee for your account.

## Privacy and safety

- TheGram keeps your settings, settings profiles, the Instagram usernames you used in this browser, and what you choose to save (history, Gallery, notes, watchlist). All of it stays in this browser profile, separated by account. **Forget** on an account removes everything kept for it.
- The Gallery's protected collections and encrypted backups use passcode-derived keys. The app lock hides the interface; it is not encryption of your Instagram session.
- Diagnostic reports hold versions and feature health, never account names, addresses, message text or page content.
- No telemetry, no analytics, no ads, no remote code. The Firefox manifest declares that no data is collected.
- Requests TheGram makes are bounded and paced, with backoff when Instagram rate limits. Downloads, Save to Gallery and profile lookups first use what Instagram already loaded on the page, so most of them make no extra request at all.

## Build from source

| Task | Command |
| --- | --- |
| Install dependencies | `npm ci` |
| Run in a development browser with live reload | `npm run dev` (Chrome) or `npm run dev:firefox` |
| Build both browsers | `npm run build` |
| Build and zip both browsers | `npm run package` |
| Type check | `npm run typecheck` |
| Tests (802 in 74 files) | `npm test` (use this, not `npx vitest`; see [TESTING.md](TESTING.md)) |
| Lint the Firefox build | `npm run lint:firefox` |
| Smoke test the packages in installed Chrome and Firefox | `npm run smoke` |
| Audit the UI (names, focus, contrast, overflow) | `npm run ui-audit` |
| Synthetic performance run | `npm run perf` |
| Store screenshots and promo tiles | `npm run screenshots` |
| Submit the Firefox package to addons.mozilla.org | `npm run sign:firefox` (needs AMO API keys; see [docs/store/SUBMIT.md](docs/store/SUBMIT.md)) |
| Type check, test and package | `npm run check` |

Built with TypeScript, [WXT](https://wxt.dev/) and Vitest. Read [ARCHITECTURE.md](ARCHITECTURE.md) before adding a feature: each feature declares its settings, dependencies, capability detection, start and cleanup, and shares the selectors, navigation and media discovery in `src/instagram/`.

## Project documents

| Document | What is in it |
| --- | --- |
| [PRD.md](PRD.md) | Product scope and the release acceptance checks |
| [FEATURES.md](FEATURES.md) | Every tracked behavior: source, feasibility, implementation, verification |
| [COMPATIBILITY.md](COMPATIBILITY.md) | Browser and Instagram limitations and the supported alternatives |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Engineering decisions and why |
| [TESTING.md](TESTING.md) | Commands, coverage, known issues and outstanding live checks |
| [PROGRESS.md](PROGRESS.md) | What is done, blockers and the next task |
| [PLANS.md](PLANS.md) | The five-part plan from here to a store release |
| [DESIGN.md](DESIGN.md), [PRODUCT.md](PRODUCT.md) | The visual system and the product principles |
| [RyukGramAudit.md](RyukGramAudit.md) | The feature audit of the iOS tweak RyukGram that seeded the inventory |

TheGram reimplements behavior for the browser independently; it contains no code from RyukGram or SCInsta.

## License

[MIT](LICENSE). TheGram is an independent project and is not affiliated with, endorsed by or sponsored by Instagram or Meta.
