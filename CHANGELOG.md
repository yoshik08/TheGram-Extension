# Changelog

## 1.0.4 (2026-12-14)

### Fixed
- Chat backgrounds did nothing you could see: choosing Dusk, Midnight or another background left the chat black. Instagram draws the conversation on black layers of its own, which covered the background. TheGram now makes those layers see-through behind the messages. Message bubbles, menus and pictures are left alone.
- The backgrounds faded from almost black to black and were hard to tell apart from Pure black. Midnight, Forest, Dusk, Ocean and Ember now show their color clearly and stay dark enough to read.

### Changed
- While Instagram is in its light appearance, chat backgrounds are not drawn, because they are dark. The background menu says so.

## 1.0.3 (2026-12-14)

### Fixed
- The Home feed still moved on its own while scrolling, sometimes left the screen blank, and sometimes stopped scrolling. Instagram's feed works out each post's height from where the next post starts. Hidden posts were removed from the layout, so the heights stored around them were wrong. Hidden posts now stay in place with no height, and the feed scrolls normally.
- The "Instagram has nothing new" note at the end of the feed could appear while Instagram was still loading, then vanish. It now waits while Instagram's loading spinner is shown.

## 1.0.2 (2026-12-13)

### Fixed
- The Home feed jumped up and down while hidden posts arrived. Sponsored and suggested posts are now hidden before they are drawn.
- After a long scroll the feed stopped showing anything new. Past the posts from accounts you follow, Instagram sends only suggested posts, and Clean feed hid all of them. TheGram now asks Instagram for more a few times. Then it says so at the end of the feed, with a button to show the suggested posts.

### Added
- "Note at the end of the feed" option in Clean feed, on by default.

## 1.0.1 (2026-12-12)

### Fixed
- After the rename to TheGram, an app lock or protected Gallery collection set up earlier refused the right passcode. Old passcodes work again.
- The Gallery opened empty after the rename. It shows the media saved before it again.
- Settings backups saved before the rename were rejected on import. They import again.

## 1.0.0 (2026-12-11)

### Changed
- The dashboard is organized into pages by where things happen on Instagram: Privacy and safety, Feed and Explore, Reels and video, Stories, Messages, Profiles and activity, Downloads and links, Layout, Appearance. One page shows at a time, the sidebar counts what is on in each, and long cards group their options.
- A first-run welcome offers four starting points (Standard, Private browsing, Focus and the new Minimal preset).
- A greyed-out option says what it needs and turns it on with one press.
- Quick access lists the browser shortcuts as the browser actually set them.
- The popup keeps Gallery and All settings in reach, and says Ghost mode is not active while paused.

### Fixed (found on live Instagram in Chrome)
- Notification history stored grouped notifications as fragments.
- The Ghost button stayed on top of Instagram's Notifications and Search panels.
- Explore and profile-grid previews got speed and picture-in-picture buttons.
- A tab left open while TheGram was reloaded kept broken controls and logged errors; it now clears them and offers to reload.
- Ghost mode's WebSocket wrapper made Chrome file Instagram's late sends as TheGram errors.
- Short dashboard pages stretched to the sidebar's height; empty cards floated their titles.

### Fixed (found on live Instagram in Firefox, 2026-12-11)
- Photos Instagram stores as HEIC but sends as JPEG were saved with a `.heic` name; they are now named `.jpg`.
- A post opened on its own page or in the post dialog had no Download or Copy link button.
- After Firefox reloaded or updated TheGram under an open tab, every stylesheet and the Ghost button were there twice.
- After the first-run welcome, the dashboard stayed scrolled past its title and focus was left on a hidden button.

### Verified live in Firefox 162
- Install from the store zip, first-run welcome, popup and dashboard with no TheGram console errors, a keyboard settings change (PRD 2, effect), navigation (PRD 3), downloads with cancel (PRD 5), a filter on and off (PRD 6), the kill switch (PRD 7), Ghost mode holding a story view, focus rings and the narrow dashboard. Not yet: restart persistence (needs a signed build), account switching, extended browsing.

### Verified live in Chrome
- Kill switch (PRD 7), a filter off and on (PRD 6), download with cancel and failure recovery (PRD 5), Reels auto-scroll, Notification history, pinned people in the Share list, Ghost button.

## 0.1.0 (first release candidate, 2026-12-09)

First version for the Chrome Web Store and addons.mozilla.org. Everything below is tested on synthetic pages in Chrome 156 and Firefox 161. **None of it has been verified on live instagram.com yet**: see "Not verified yet" at the end.

### Privacy
- Ghost mode: hold back story views, read receipts and typing, each on its own, and stop Instagram saving what you open from search. Send one on purpose with **Mark as seen** (Story tools) or **Mark as read** (in a chat), or let chosen people see you.
- App lock: a passcode over Instagram and TheGram's own pages.
- Direct outside links, Copy clean link, Confirm actions (likes, follows, unfollows, comments, reposts, calls, follow requests, voice messages).

### Feed and filtering
- Clean feed: sponsored, suggested posts and reels, suggested accounts, Meta AI, optional Threads links, lives, AI-labelled posts and sensitive covers.
- Fewer distractions, Hidden words and accounts with like thresholds, Simplify Instagram (sidebar entries and order, Repost, Save and Share buttons, call buttons, Messages-only mode with schedules, Reels scroll lock).

### Video and Reels
- Video speed, Video controls (seek bar, picture in picture, K/M/J/L keys, start muted, reel date, the song on a reel), Reels auto-scroll, Reel limits.

### Downloads and Gallery
- Downloads for posts, reels, carousels, stories, highlight covers, profile pictures, voice messages and reel audio, locally or to the Gallery. Gallery: collections, tags, search, ZIP export, crop and rotate, protected collections, your own stories kept on request.

### Profiles and messages
- Profile tools, Follower analysis with growth charts, Watchlist, private notes, Find in lists, Follow requests log, Notification history.
- Message templates, Chat backgrounds, Chat tools (hidden chats, pinned people in the Share list, folded reels, Notes row).

### Appearance and settings
- OLED dark (always on with Instagram's dark mode), Accent color, Instagram font, Exact dates, Start page.
- Dashboard with typo-tolerant search, presets, favorites, recently changed settings, live previews and compatibility notes. Settings profiles per account, backups (optionally encrypted), a troubleshooting report, keyboard shortcuts (Alt+Shift+P, Alt+Shift+G).

### Not verified yet
- No feature has been checked on live instagram.com. The selectors, labels and request names TheGram relies on are modeled from public sources and saved pages. See TESTING.md, "Outstanding live checks".
- Ghost mode has not been checked with a second account.
- Labels are matched in English only; other Instagram languages leave some features inactive (COMPATIBILITY.md, "Languages").
- Firefox: settings after a browser restart need a signed build to confirm.
