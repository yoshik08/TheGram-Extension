# TheGram compatibility

Browser and Instagram Web limitations, and the supported alternatives.

## Browsers

| Browser | Target | Build output | Tested version | Notes |
| --- | --- | --- | --- | --- |
| Chrome (desktop) | Manifest V3, service worker background | `.output/chrome-mv3/`, `.output/thegram-0.1.0-chrome.zip` | 156.0.8078.48 (smoke test, synthetic page) | Installs unpacked. |
| Firefox (desktop) | Manifest V3, background scripts, Firefox 140 or later | `.output/firefox-mv3/`, `.output/thegram-0.1.0-firefox.zip` | 161.0.1 (smoke test, synthetic page); 162.0 (live on instagram.com, 2026-12-11) | Firefox release builds need a signed add-on for permanent installation. |

### Firefox: minimum version and Android

`strict_min_version` is `140.0` because the manifest declares `data_collection_permissions` (no data collected).
`web-ext lint` warns that Firefox for Android only supports that key from version 142. TheGram targets desktop Firefox only, so the warning is accepted and Android is not supported.

### Firefox: host permission

In Firefox MV3 the user can withhold or revoke the `https://www.instagram.com/*` host permission (about:addons → TheGram → Permissions).
Without it, the content script does not run and the popup cannot read any tab's address. The popup then says "Allow TheGram to run on instagram.com to use this on the current tab." and shows an "Allow on instagram.com" button that calls `permissions.request`.
Because the address of every tab is hidden in that state, the message appears on non-Instagram tabs too.

### Firefox: add-on reloaded or updated under an open tab

Firefox injects the content scripts again into tabs that are already open when the add-on is reloaded or updated, and the old copy stops without running its cleanup (seen live, Firefox 162, 2026-12-11). The new copy removes what the old one left (TheGram's own elements, and its `data-thegram-*` marks on Instagram's elements) before it starts, so the page has one of each control without a reload. The App lock's cover and its page mark are left alone. Chrome does not inject into open tabs; there the old copy notices it is orphaned and offers "Reload".

### Firefox: settings after a restart

Settings persistence across a browser restart is verified in Chrome only.
In Firefox the smoke test installs TheGram as a temporary add-on, which Firefox removes, along with its storage, at shutdown. Verifying persistence needs a signed build (see TESTING.md).

## Instagram Web

### Accounts and settings profiles

Account detection and per-account settings: **direct support**, verified on synthetic pages only.

- **How the account is found.**
  - TheGram reads the username from the profile link in Instagram's navigation bar: the desktop sidebar, or the bottom bar of a narrow window. It never reads cookies, tokens or network responses.
  - The bar is recognized by its Explore (`/explore/`) and Reels (`/reels/`) links, which are not localized, so detection works in every interface language.
  - If the bar links to more than one profile, or what looks like a bar contains page content, TheGram treats the account as unknown rather than guessing.
- **Pages without a navigation bar.**
  - The login page and the full-screen story viewer opened directly from a link have no bar.
  - TheGram waits 5 seconds, then uses the settings of the most recently seen account.
  - In that state features are told no account is confirmed and must not store per-account data.
  - Once the bar appears, features restart for the confirmed account.
- **Detection is sticky within a page.** Once a page has shown an account, losing the bar (for example when opening a story) keeps that account. Only a different username changes it.
- **Usernames are the key.**
  - Renaming your Instagram account makes TheGram see a new account with its own default profile.
  - To keep your settings, link the new username to the old profile in the dashboard (**Profiles and accounts**), then **Forget** the old username.
- **What isolation means.**
  - Isolation separates TheGram's settings and stored data between accounts in this browser profile. It does not change what other people can see on Instagram.
  - Usernames are stored locally in `storage.local`, so the popup and dashboard can show them. They are never logged in diagnostics.
- **Popup on a tab opened before installation.** The popup asks the Instagram tab's content script which account it shows. A tab opened before TheGram was installed or updated has no content script, so the popup shows the most recently seen account until the tab is reloaded.
- **Live verification is pending** in both browsers. The navigation-bar fixture (`navBar()` in `tests/fixtures/instagram.ts`) has not been compared with live markup.

### Ghost mode

Ghost mode: **browser equivalent** for story views and typing, **partial support** for read receipts. **Unverified on live Instagram**, including whether other accounts see any difference.

- **How it works on the web.**
  - RyukGram hooks the iOS app. TheGram cannot, so it stops the signals Instagram's web page sends, using a script in the page's own world. That script wraps `fetch`, `XMLHttpRequest`, `sendBeacon` and `WebSocket.send`.
  - Only the requests and frames named in `src/instagram/signals.ts` are affected. Those names come from open-source projects (see FEATURES.md) and Instagram can rename them at any time. A renamed signal is simply sent again. Ghost mode cannot detect that on its own, which is why the popup shows what was actually held back.
- **Read receipts are only partly covered.** One source reports that Instagram Web also confirms reads from a SharedWorker, a background script shared by Instagram tabs. Page scripts cannot reach it, and Manifest V3 offers no cross-browser way to filter its requests by name. Blocking the page's own read request may also leave chats looking unread in your own inbox.
- **Typing.** Typing frames are recognized by their field names. A frame carrying message text is never dropped, so a message that mentions those words is still sent.
- **Tabs opened before installing or updating TheGram.** The page script is added only when a page loads. Such tabs keep sending every signal until reloaded, and the popup says so on them.
- **While the page loads.** Recognized signals wait until TheGram knows the account's settings, normally a fraction of a second. On a page without Instagram's navigation bar, such as a story opened from a link, they can wait up to the 5-second account fallback. If no settings arrive within 15 seconds, they are sent, so a broken TheGram cannot break Instagram.
- **What it does not hide.** Your active status, live viewing, likes, replies and reactions are separate signals, not covered yet. Instagram may also infer activity in other ways, for example from media requests or its own server-side records. Ghost mode changes what this browser sends; it is not a guarantee of what others can see.
- **Mark as seen and Mark as read (2026-12-09).** The page script keeps the last 20 signals it held back, for 30 minutes, and sends one again only when you press "Mark as seen" (Story tools menu) or "Mark as read" (in a chat), or reply with "Mark a chat read when I reply" on. It picks the newest held signal that contains the story's media id or the chat's thread id. Whether Instagram's requests carry those ids is not yet verified; when nothing matches, the button says nothing was held back. Instagram may report a story view only as you move on, so "Mark as seen" can find nothing until then. Signals older than 30 minutes, or from a page that was reloaded, are gone.
- **Exceptions (2026-12-09).** "Let chosen people see me" lets story views through on the stories of accounts on one list, and read receipts in one-to-one chats with accounts on another. Ghost mode follows the page: a signal Instagram sends late, after you moved on, follows the page you are on then. Group chats and per-story choices are not offered. The other person in a chat is read from the first profile link in the conversation, which is modeled.
- **Local seen and read marks.** "Show stories I watched as seen" dims tray items of accounts whose stories you opened in the last day, and "Show chats I opened as read" removes the bold unread text in your inbox. Both are only in this browser; the other person sees nothing. Instagram's unread dot is not recognized yet.
- **Not offered:** RyukGram's per-button read receipt modes beyond these.

- **Recent searches** (option, off by default): holds back the request that saves an opened search result to Instagram's Recent list. The request name is modeled; if Instagram saves recent searches another way, entries still appear. Searches saved before stay until cleared in Instagram's search panel.

### Clean feed

Clean feed (`filter.clean-feed`): **partial support**, verified on synthetic pages only.

- **English labels.** Sponsored and suggested posts and suggestion blocks are recognized by the labels Instagram prints on them ("Sponsored", "Suggested for you", "Suggested posts"). With another interface language nothing is hidden. Add the translated labels to `CLEAN_FEED` in `src/instagram/selectors.ts` to extend it.
- **Only whole labels count.** An element whose entire text is the label is a match; a caption that mentions the word is not. If Instagram renders the label together with other text in one element, the post is not hidden.
- **Feed and side column only.** Ads inside stories, reels, Explore and shopping, survey cards, Facebook cards and "Try free AI creation tools" units are separate rows, not done yet.
- **Reversible.** Turning it off brings every item back without a reload, which PRD check 6 requires.
- **How hidden posts are hidden.** A hidden post stays in the page with no height and nothing visible, rather than being removed from the layout. Instagram's feed measures each post from where the next one starts, and removing posts from the layout made the feed jump, go blank or stop scrolling. Screen readers and the keyboard skip hidden posts as before.
- **The end of the feed.** After the posts from accounts you follow, Instagram sends only suggested posts. With "Hide suggested posts" on, nothing new appears there, by design. TheGram asks Instagram to load more a few times (a dispatched `scroll` event, at most 4 in a row). Then it shows a note at the end of the feed, with "Show suggested posts" to show them on this page. TheGram cannot make Instagram send more posts from followed accounts. Whether Instagram answers the dispatched event is not verified live yet.
- **Hidden posts are measured first.** Posts are hidden before the page paints, but Instagram may measure a post in the same step it inserts it, before any extension code can run. If the feed still shifts slightly when a hidden post arrives, that is the cause.

### Fewer distractions

Fewer distractions (`filter.distractions`): **partial support**, verified on synthetic pages only.

- **Only what this browser shows.** Hiding counts does not hide your own counts from anyone else, and Instagram still records views and plays. This is not a privacy setting.
- **English labels for counts and stories.** Counts are found next to the Like, Comment, Share and Repost icons by their English accessible labels. Story items are found by `/stories/` links or the label "Story by …". With another interface language the counts beside icons and a label-only tray stay visible. Add the translated labels to `DISTRACTIONS` in `src/instagram/selectors.ts` to extend it.
- **Comment counts stay** in "View all N comments" links. Hiding the link would remove the way to open the comments, and TheGram does not rewrite Instagram's text.
- **Autoplay covers feed videos only.** Reels and stories are made to play on their own and are left alone. A video that starts within 1.5 s of a click or key press inside its post counts as started by you. Videos it paused stay paused when the feature is turned off.
- **The stories tray needs at least two stories** to be recognized, so a tray with a single story stays visible.
- **Explore** is replaced only at `/explore/`. "Show Explore this time" lasts until you navigate away. Search and hashtag pages are not affected.
- **Not assessed yet:** hiding trending searches, search suggestions and sponsored posts between comments (`search.hide-trending`, `search.hide-suggestions`, `comments.hide-sponsored`). Whether Instagram Web shows these at all needs a live look before they can be classified.

### Video speed

Video speed (`reels.playback-speed`): **browser equivalent**.

- One button steps through the speeds, instead of RyukGram's hold-to-open playback menu. Seek, next/previous and picture-in-picture are separate rows.
- The speed applies to every video on the page at once.
- The button lines up beside Instagram's mute toggle, found by its English labels ("Toggle audio", "Audio is muted", "Audio is playing"). Without that toggle it sits 48px from the bottom-right corner, where the toggle normally is. At 1× it shows only on hover or keyboard focus. A video whose wrapper is not positioned within two levels gets no button but still plays at the chosen speed.
- Instagram may reset the speed when it swaps a video's source. TheGram applies it again when the video loads or starts.

### Video controls

Video controls (`reels.video-controls`): **browser equivalent**.

- **Seek bar.** Instagram Web shows no timeline on reels and stories; TheGram adds a native range input along the bottom edge of each player. Photo stories have no media timeline, so they get none, and neither does a video whose wrapper is not positioned within two levels. Story navigation by arrow keys is suspended only while the seek bar has focus.
- **Picture in picture.** Shown only where the page may request it (`document.pictureInPictureEnabled`). The smoke test found it supported in Chrome 156 and Firefox 161. Older Firefox versions do not let pages open picture in picture; there the button is hidden and Firefox's own picture-in-picture toggle does the same job. If Instagram disables picture in picture on a player, the button re-enables it for that video because the user asked.
- **Song on a reel (`reels.music-info`): partial.** TheGram shows the song or original sound that Instagram names for the reel and copies it; it cannot identify music that has no credit. Identifying a song from its audio needs a fingerprint database or a remote recognition service, and CLAUDE.md excludes both a backend and sending content to third parties; capturing the tab's audio would also need an extra permission. The label comes from Instagram's media answer, whose field names are modeled and not yet checked on the live site; a reel with no credit, or an answer in another shape, shows nothing.
- **Start every video muted.** Each new source is muted once when it loads or starts. Instagram's own mute icon may still show "Audio is playing" for a moment, because TheGram mutes the element and not Instagram's internal state. Unmuting with Instagram's button keeps sound for the current video. RyukGram's hold gestures, next/previous buttons and the expanded player are not reproduced.

### Downloads

Downloads (`dl.posts`): **browser equivalent**.

- **What is covered.** Photos, videos and every item of a carousel, from feed posts, post pages and the Reels viewer, in the largest version Instagram offers to this account. Stories and profile pictures are covered by Story tools and Profile tools. Audio extraction is an opt-in reel button. It works only when Instagram serves the reel as separate video and audio tracks (a DASH manifest), and saves that track as `.m4a` without converting it to MP3. Voice messages get a button only when Instagram plays them from a regular file; whether it does is unverified, and `blob:` voice notes cannot be saved. A quality picker is not done yet.
- **How files are found.** One request to Instagram's media-info endpoint per click, with the browser's session (ARCHITECTURE.md, "Downloads"). If Instagram changes or removes that endpoint, downloads fail with "Couldn't read this post's files" and nothing else is affected. After a "slow down" answer every download pauses for at least 30 seconds.
- **Permitted content.** Only media the signed-in account can already open is returned by Instagram. View-once and disappearing messages are never downloaded (see below). An owner's choice to disallow downloads of their reels is not yet detected; TheGram does not know which field carries it on the web.
- **Post pages (2026-12-11).** A post opened on its own page or in the post dialog has no `<article>` in Instagram's markup; TheGram recognizes it from its own Like–Comment–Share row instead, and only for Downloads and Copy clean link (filters leave a post you opened alone).
- **File type (2026-12-11).** Instagram stores many photos as HEIC but sends JPEG (`stp=dst-jpg…` in the address); files are named for what is actually sent.
- **Progress** counts finished files ("2 of 5"). A single large video shows a spinner, not a percentage.
- **Firefox and Chrome** both save to the default download folder, in an `TheGram` subfolder unless that option is off. If the browser is set to ask where to save each file, it asks for each one.
- **HD (2026-12-09).** TheGram saves the largest photo and video version Instagram lists for this account. Instagram sometimes serves a higher-quality video only as separate DASH video and audio tracks. Combining them would mean re-encoding or muxing in the browser, which TheGram does not do, so those tracks are not offered as a video download (the audio track alone is, through the audio button).
- **Audio to the Gallery (2026-12-09).** The reel audio button now opens the same menu as the download button; Save to Gallery files the sound in the author's collection.
- **Private accounts' long links** carry the media id in their first 11 characters; that reading is unverified for codes longer than 11.

### Profile tools

Profile tools (`profile.tools`): **browser equivalent**.

- **Placement** after the element whose whole text is the username. If none is found, for example because Instagram shows only the display name, the button goes at the end of the profile header.
- **Name, bio and picture** come from Instagram's `web_profile_info` endpoint, one request per profile when the menu opens. If Instagram changes it, those items say "Not available"; copying the username and link keeps working.
- **Exact counts** need Instagram's tooltip number (`title`). Counts without one, and counts outside the profile header (such as follower lists), stay as Instagram writes them. The pattern accepts "12,534", "12.534" and "12 534", but abbreviations are recognized only for K, M and B and two CJK units.
- **Copy all** has fixed sections. RyukGram's customizable sections and visit notes are not reproduced yet.
- **Bulk downloads** read only posts the account can see, slowly (about 3 seconds per 12 posts), and stop at 500 posts or after repeated "slow down" answers. Tagged posts (`dl.save-all-tagged`) are not covered. The user feed endpoint is modeled; if it changes, the menu says "Couldn't read this profile's posts".
- **Grid numbers** cover at most the first 120 posts of a profile per visit, to keep requests bounded. Counts the owner hid stay hidden even if Instagram's answer contains them. Dates are shown in local time.
- **Visit history** stays in this browser for the signed-in account; another account's list is separate, and forgetting the account deletes it.

### Simplify Instagram

Simplify Instagram (`nav.simplify`): **browser equivalent**.

- It changes only what this browser shows. Typing a hidden page's address or following a link to it still opens it; Messages-only mode then covers Home, Explore and Reels with its note.
- Create, Search, Notifications and the call buttons are recognized by English labels. In other languages those stay visible, while the Reels, Explore and Home entries (found by href) are still hidden.
- Messages cannot be hidden: in Messages-only mode it is the way in, and hiding it otherwise would leave no route to chats.
- RyukGram's Messages-only schedules and its reworked messages page are not reproduced.

### Reels auto-scroll

Reels auto-scroll (`reels.auto-scroll`): **browser equivalent**. It relies on Instagram looping reels (a jump back to the start) or ending them. It moves on by scrolling the next reel into view, which is unverified against Instagram's own scroller. Sponsored reels are recognized by the English label.

### Reel limits

Reel limits (`reels.limits`): **browser equivalent**.

- It is a self-control aid, not enforcement. Turning the feature off, pausing TheGram or using another browser lifts it. Upstream's strict countdown before turning limits off is not reproduced.
- Only Instagram's Reels pages count. Reels watched inside the feed, a post dialog or a chat are not counted or covered.
- Counting reels relies on Instagram putting each reel's code in the address as you scroll. If it does not, only time limits work.
- Usage is per browser. Time on the phone app or another computer is not included.
- Weekends can have their own allowance; separate limits for each weekday are not done. Exempt accounts are recognized from the author link beside the reel, so a reel whose author link has not rendered yet counts until it appears.

### Story tools

Story tools (`stories.tools`): **browser equivalent**.

- Stories are identified by their address. If Instagram opens a story without the media id in the address, only highlights' page fallback is available, and copying the link is disabled.
- Highlights: Instagram's address names the highlight, not the item. TheGram saves what the viewer shows: the largest photo, or a video only when it is a direct file. A video streamed in pieces (`blob:`) cannot be saved from a highlight yet.
- Viewing a story to download it is a normal view. Whether the owner sees you in the viewer list depends on Ghost mode, not on Story tools.
- The button sits in the window's bottom-right corner rather than among the viewer's controls, because the viewer's markup is unverified.
- "Don't move on by itself" assumes the viewer advances when a video story reaches its end. Photo stories are timed by Instagram and cannot be held; Instagram's own pause button (or holding the mouse down) still works for them.

### Hidden words and accounts

Hidden words and accounts (`filter.content`): **browser equivalent**.

- **Like thresholds** use the count Instagram prints. A post without a printed count is never folded: one whose owner hid likes, or one showing only "Liked by x and others". View counts on reels are not used yet; where Instagram shows them is unverified live.

- Only text Instagram shows in the post is matched: caption, author, location and the comments loaded with it. Text inside images, videos or audio is not.
- The author is the post's first profile link. For collaborative posts only the first collaborator is checked; a post that merely tags a hidden account is caught only if the username appears in its text.
- Stories are filtered by account only (tray and viewer); words inside stories are not readable in the page. Comments under a post are not filtered yet. The viewer's Next control is found by its English label.
- It changes only this browser. Instagram's own Hidden words setting (which also hides comments on your posts from others) is separate.

### Chat backgrounds

Chat backgrounds (`dm.chat-backgrounds`): **partial support**. Only this browser sees them; the other person sees Instagram's chat theme. Image, GIF and video backgrounds and bubble tint are not offered.

- Instagram draws a conversation on opaque black layers of its own. Live on 2026-12-14 they covered the background completely. Since 1.0.4 TheGram makes the large, dark, opaque layers behind the messages see-through. It finds them by testing what lies under three points of the message area, not by Instagram's class names. The fix is fixture- and smoke-tested, not yet seen live.
- The header and the message box row keep Instagram's color. A covering layer that is translucent, draws a picture (an Instagram chat theme) or ignores pointer events stays as it is, and the background stays hidden behind it.
- The presets are dark. While Instagram is in its light appearance they are not drawn, and the menu says "Shows only while Instagram is dark".

### Message templates

Message templates (`dm.templates`): **browser equivalent**. Inserting relies on the browser's `insertText` command, which rich-text editors like Instagram's normally treat as typing; this is unverified live. Templates are one line each, and the button's position beside the message box is modeled.

### App lock

App lock (`privacy.app-lock`): **browser equivalent**.

- **What it protects:** what Instagram shows in this browser, from people using your computer. Instagram tabs, TheGram's popup, dashboard and Gallery stay covered until the passcode is entered in TheGram.
- **What it does not protect:**
  - Your Instagram account: your login still works in other browsers, apps and devices.
  - This browser against someone who can open its developer tools, disable or remove TheGram, or read the profile folder. The lock is a cover, not encryption; only the Gallery's protected collections are encrypted.
  - The tab's title and icon, which still show what Instagram sets.
  - Instagram's own notifications, if you allowed them in the browser.
- **Forgotten passcode:** there is no recovery. Remove TheGram's data, or reinstall it, to clear the lock; that also clears TheGram's settings.
- **Where the passcode is typed:** keys typed into instagram.com can be read by the page's scripts, so the form on the Instagram lock screen is not part of Instagram's page. It is TheGram's own page (`unlock.html`) in a frame inside a closed shadow root; Instagram's scripts cannot read a cross-origin frame. The popup, dashboard and Gallery unlock too.
- **Side effect of that frame:** `unlock.html` is web-accessible on www.instagram.com, so a script there could detect that TheGram is installed by trying to load it. It learns nothing else: the page holds only the form.
- **Auto-lock** counts time since unlocking, not inactivity. The browser's `idle` API would need an extra permission.

### Gallery

Gallery (`gallery.local`): **browser equivalent**.

- **What protection protects:** files in a protected collection, and their names, types and tags, are unreadable in the browser's storage without the passcode. That covers someone browsing the profile folder, a copied profile, or another extension.
- **What protection does not protect:**
  - It does not protect anything while the collection is unlocked and the page is open.
  - Collection names, item counts, sizes and dates stay readable.
  - It cannot stop someone with access to your unlocked computer from capturing the screen.
  - A forgotten passcode cannot be recovered, by design.
  - Unprotected collections are stored as plain files in the browser's storage.
- **Where it lives:** the browser profile's IndexedDB for the extension. Clearing the extension's data, uninstalling TheGram, or a profile reset deletes the gallery. Export what matters.
- **Storage quota:** browsers limit how much an extension may store, roughly a share of free disk space. A full disk makes adding fail with a message.
- **Saving from Instagram:** the download menu on posts and Reels adds available photos and videos to the detected account’s Gallery. This needs access to Instagram’s media CDN hosts. A signed-in CDN check on Instagram is pending.
- **Firefox private windows** may refuse IndexedDB for extensions, depending on the Firefox version and settings. The gallery then cannot open there.

### Full-size photos

Full-size photos (`media.viewer-zoom`): **browser equivalent**.

- **The largest size Instagram sends this browser**, usually 1080 pixels wide. Instagram Web does not offer a larger original.
- **Photos only.** Videos have Instagram's own full-screen control.
- **Which carousel slide** is decided from the page layout (the slide whose centre is inside the post). This is modeled from Instagram's sliding carousel and not yet verified live.

### Private profile notes

Private profile notes (`profile.notes`): **browser equivalent**.

- **Written in TheGram, not on Instagram:** the editor is in the dashboard, so Instagram's page never receives the keys.
- **Shown out of the page's reach:** the note is in a closed shadow root that Instagram's scripts cannot read through the DOM. Anyone looking at the screen still sees it, and it is stored unencrypted in the browser's extension storage, like the rest of TheGram's history.

### Watchlist

Watchlist (`watchlist.alerts`): **browser equivalent**.

- **Only while Instagram is open.** An extension cannot read Instagram while no Instagram tab is open without keeping your session in its background, so changes are found when you next use Instagram: on a visit to the profile, or in the daily round. There are no system notifications, so no `notifications` permission is needed.
- **Paced on purpose.** At most 10 profiles per round, about half a minute apart, and the round stops at the first "slow down" answer. With 50 profiles watched, a full pass takes several visits to Instagram.
- **Only what you can see.** Private profiles you do not follow show only what Instagram shows you. Contact details beyond bio links are not on the web profile. A profile that blocks you, is renamed or is deactivated is reported as "can no longer be found", without guessing which.
- **Endpoint fields** (`bio_links`, `pronouns`, `is_private`) are modeled, not verified live. A field Instagram stops sending is never reported as a change.

### Direct outside links

Direct outside links (`links.strip-tracking-opened`): **browser equivalent**.

- **Security trade-off:** Instagram's redirect checks outside links against Meta's list of harmful sites before you reach them. Skipping it skips that check. Keep the browser's own protection (Safe Browsing in Chrome, Phishing and Malware Protection in Firefox) on.
- Only links that go through `l.instagram.com`, `l.facebook.com` or `/linkshim/` are changed. The redirect host is modeled, not verified live.

### Start page

Start page (`nav.launch-tab`): **browser equivalent** of the app's launch tab.

- **Only fresh visits.** It acts only when Instagram is opened at its plain address in a new navigation. Bookmarks to other Instagram pages, reloads, back and forward, and Instagram's own Home button are left alone, so Home stays reachable.
- **Feed addresses.** The Following and Favorites feeds use Instagram Web's `?variant=following` and `?variant=favorites` addresses. They are modeled, not verified live. If Instagram drops them, Instagram decides what that address shows.
- **A brief first view.** Instagram starts rendering Home before TheGram's settings are read, so Home may show for a moment before the chosen page.

### Exact dates

Exact dates (`ui.custom-date-format`): **browser equivalent**.

- **Where it applies:** only times Instagram marks with a `<time datetime>` element. Times written as plain text, if any, keep their wording.
- **Language and time zone** come from the browser. The two ISO-style formats are the same everywhere. Custom patterns are not offered.
- **Screen readers** may read Instagram's original age as well as the date, because the original text is hidden visually rather than removed. Instagram's own hover title is unchanged.

### Follower analysis

Follower analysis (`analyzer.followers`): **browser equivalent**.

- **Own account only.** TheGram reads only the signed-in account's lists, the authorized data PRD asks for, and only on request. Other people's lists, background scans and watchlists are not offered.
- **Reading, not acting.** RyukGram's batch unfollow and bulk removal would be automated actions on the account (Instagram's terms and CLAUDE.md's out-of-scope automation), so TheGram links to profiles instead.
- **Size and pace.** About 3 seconds per 50 accounts, so 2,000 followers take about 2 minutes. Lists over 10,000 are refused. Repeated "slow down" answers stop the scan with a message rather than retrying indefinitely.
- **Accuracy.** Instagram may omit some accounts from these lists (for example restricted or deactivated ones), so counts can differ slightly from the profile header.
- **Endpoints** are modeled and unverified live; if they change, the scan stops with "Instagram answered in an unexpected way".
- **Growth** is measured only at your own scans, so the chart shows the counts on those days, not daily history. Instagram Web offers no follower history to read, and TheGram does not scan in the background.

### Confirm actions

Confirm actions (`confirm.actions`): **browser equivalent**.

- **English labels.** Like hearts are recognized by their accessible label "Like", and buttons by their text ("Follow", "Follow Back", "Unfollow", "Post"). Other interface languages are not covered yet.
- **Double-click likes** are caught through the `dblclick` event on a post's photo. Whether Instagram Web likes on that event or on two separate clicks is unverified.
- **Keyboard.** Enter and Space on a Like or Follow control and Enter in the comment box are caught as well as clicks.

### Chat tools

Chat tools (`dm.chat-tools`): **browser equivalent**, added 2026-12-09, not yet verified on Instagram.

- **Hidden chats are hidden in this browser only.** The chat stays in your account: Instagram's app, other browsers and anyone signed in to your account still see it, and new messages in it still notify you as usual. It is not a privacy guarantee. With App lock on, the dashboard and Instagram tabs are locked, but the inbox line that shows hidden chats is not separately protected.
- **The Share list (seen live, 2026-12-10)** shows each person or group by display name only: no username, no link, and a generic picture label. A hidden chat is therefore left out of the Share list by its title (the same name), as well as by username where one is shown, so hidden groups are left out too, and anyone else with exactly the same display name is left out with them.
- **Pinned people need one visit to their chat.** Pins are usernames and the Share list shows names, so TheGram remembers the name shown at the top of a pinned person's one-to-one chat when you open it (kept in this browser, per Instagram account, and only for people you pinned; unpinning forgets it). Until then, a pin takes effect only if the person's name is written exactly as their username. Someone else with the same display name is moved up too. The list is a flex container, so reordering works once a row matches.
- **Rows matched by title (seen live, 2026-12-09).** Instagram's inbox rows carry no link to their chat, so a hidden chat is matched by its title, the name shown at the top of the chat and in its row. Two chats with the same title are hidden together, and a chat whose title changes (a renamed group) comes back. "Show chats I opened as read" uses the title only while the row shows what it showed when you opened the chat; a new message brings the unread look back, and the mark is not kept after a reload.
- **Fold reels** and **the Notes row** are recognized by reel links and by the English "Your note" label.

### Find in lists

Find in lists (`profile.list-filter`): **partial support**, added 2026-12-09.

- Only the rows Instagram has loaded can be searched; scroll the list to load more. Sorting and pinning viewers are not offered, because they would require moving Instagram's own elements.
- A list is recognized as any dialog with at least three accounts' profile links. Not yet verified on Instagram's followers, likes and story viewer dialogs.

### Follow requests log

Follow requests log (`profile.follow-requests`): **browser equivalent**, added 2026-12-09.

- Only requests sent from this browser while the feature is on are logged. Instagram never says whether a request was declined, withdrawn by you elsewhere, or expired, so TheGram says "no longer pending". It learns this when you open the profile again.
- The "Requested", "Following" and "Follow" labels are English; other interface languages are not covered yet.

### Notification history

Notification history (`notif.history`): **browser equivalent**, added 2026-12-09.

- Only notifications shown in Instagram's panel while it is open in this browser are kept, as their visible text, for the signed-in account, up to 500. Instagram's own older notifications that you never open are not fetched.
- The panel is recognized by its English "Notifications" heading.

### Accent color

Accent color (`theme.accent`): **partial support**, added 2026-12-09. Sets the color variables Instagram uses for its buttons, links and badges; the variable names are modeled on those the OLED theme uses and are not yet verified. Colors drawn into images (story rings, gradients) stay. Tab bar opacity and keyboard colors are not offered.

### Keyboard shortcuts

Keyboard shortcuts (`adv.keyboard-shortcuts`): **direct support**, added 2026-12-09.

- Alt+Shift+P (pause) and Alt+Shift+G (Ghost mode) are suggestions; if another extension or the browser already uses one, the browser leaves it unset, and you can choose your own in chrome://extensions/shortcuts or Firefox's Manage Extension Shortcuts. This happened live in Chrome on 2026-12-11 (Alt+Shift+P unset). The dashboard's Quick access lists each shortcut as the browser set it, marks refused ones "Not set" and opens the browser's shortcut settings (in Firefox, where an extension page cannot open add-on settings, it says where to go).
- Ghost mode's shortcut changes the settings profile of the Instagram account seen most recently in this browser.
- In the page, K, M, J and L act on the video being watched (Video controls). Instagram's own mute icon may not follow a mute made with M.

### Languages

`adv.localization`: **partial support**. TheGram's own pages are in English only. Features that find Instagram's elements by address or path work in every Instagram language. Features that match Instagram's English labels (Sponsored, Suggested for you, Follow, Requested, Notifications and others, all in `src/instagram/selectors.ts`) need Instagram set to English for now. Adding a language means adding its labels there.

### Disappearing and view-once media

**Incompatible with security and privacy.** TheGram will not offer anything that defeats view-once or disappearing media, including:

- opening view-once media without it counting as viewed;
- replaying it after it is consumed;
- saving or screenshotting it without the sender's notice;
- catching it while Instagram is closed.

CLAUDE.md requires TheGram to "Respect account authorization and content access restrictions and disappearing media expectations" and to "Limit archives and downloads to accessible content the user is permitted to retain". The sender chose that their media should vanish. RyukGram (`dm.view-once-limits` and related rows) and Inssist's "Peek at photos and videos sent in DMs anonymously" are noted in FEATURES.md for completeness only.

Asked again on 2026-12-08 ("don't mark seen for one-time or two-time view pictures and videos, and view them anonymously in the browser"), this stays declined for the same reason: it is the first bullet above. Changing it means changing CLAUDE.md first, which is the owner's call.

Ghost mode's "Hide read receipts" can hold back the read signal of a chat containing such media. It never changes how the media itself is opened, counted, kept or replayed.

The same reasoning covers these rows, classified 2026-12-08:

- **Unsent messages:** keeping messages a sender unsent (`dm.keep-deleted`, `dm.background-unsend` and its exclusion list `dm.log-exclusions`). Unsending is the sender withdrawing a message.
- **Replay limits:** unlimited replays of direct stories (`dm.unlimited-replays`).
- **Instants:** auto-saving or screenshotting Instants (`instants.auto-save`, `instants.allow-screenshots`). Instants are also app-only.

### Other restrictions TheGram will not work around

**Incompatible with security and privacy** (CLAUDE.md: "Respect account authorization and content access restrictions"):

- `reels.unlock-password`: opening reels their owner locked behind a password.
- `stories.reveal-bypass`: removing the Reveal sticker's blur, which asks viewers to reply first.
- `stories.poll-answers-early` and `stories.viewers-answers`: seeing poll, quiz or slider results that Instagram withholds, or other viewers' answers.
- `dm.blocked-composer-bypass`: writing in a conversation Instagram has restricted.
- `adv.account-limit-bypass`: going past Instagram's account limits.
- `dm.call-recording`: recording calls without the other people knowing. Web calls also open in their own window.
- `dm.unsent-indicator`: showing that someone unsent a message would require keeping what they removed, as the unsend logs do.

### Not offered

- `profile.local-spoofs` (fake follower counts, usernames, bios and growth shown only to you): a convincing local fake works as a tool for misleading screenshots, and a fake clearly labelled as such has no use. Declined 2026-12-09.
- `ui.context-actions`: per-context default tap actions are app behavior; TheGram's buttons each have their own switch instead.

### Unavailable on the web (added 2026-12-09)

- `live.anonymous`: watching a live joins it, and the host sees who joined; holding that back stops the stream.
- `stories.backgrounds`: stories are not created in the desktop web app.
- `dm.hide-friends-map`: the friends map is an app feature.

### Mobile-only behaviors

**Unavailable on Instagram Web.** These depend on the iOS app, touch gestures or device features that a browser page does not have. Each FEATURES.md row names the reason and, where one exists, what the web offers instead.

- **Gestures:** long-press download, swipes and holds in Reels and stories, tab swipes and holds, pinch zoom, pull-to-refresh rows. On the web these are buttons, the keyboard or browser zoom and reload.
- **iOS integration:** the Safari open-in-app extension, the share sheet and photo library, Live Text, Shortcuts, app icons, liquid glass, haptics, the native color picker, app-switcher shroud, notification mirroring and sounds, push delivery checks, device and vendor ID masking, location spoofing.
- **App internals:** MobileConfig, the app's file sandbox, its media cache, TestFlight popups, Instants, Meta glasses tools.
- **Capture detection:** pages cannot detect screenshots or recording, so hiding the interface during capture is impossible. For the same reason Instagram Web has no screenshot detection to turn off.
- **Saved-file encryption:** downloads are written by the browser into the downloads folder, so TheGram keeps no copy of saved media to encrypt.

### Native on Instagram Web

**Browser equivalent, TheGram adds nothing:**

- copying caption and comment text (selectable on the web);
- the Home button (always in the sidebar), playing reels inside the feed, muting a chat (its details), activity status (Settings), and "Seen" under your last message;
- the story mute button;
- Instagram's own language setting;
- extension updates, which browser stores deliver automatically.

### OLED dark

OLED dark (RyukGram's theme picker): **partial support**.

- **Requires Instagram's own dark mode.**
  - TheGram darkens Instagram's dark appearance further. It changes nothing while Instagram is light.
  - Turn on dark mode in Instagram with More → Switch appearance.
  - RyukGram's Light and Dark choices correspond to that Instagram setting.
- **No force option.**
  - RyukGram can force a theme regardless of Instagram's setting. TheGram cannot yet: forcing would mean imitating Instagram's own dark-mode switch, which has not been examined on live Instagram. This is tracked as `theme.force`.
- **No keyboard theme.** The on-screen keyboard belongs to the device, not to the web page (`theme.keyboard`).
- **No separate chat switch.** Messages turn black only where they use the same color variables as the rest of Instagram. This is unverified live (`theme.oled-chat`).
- **Color variables are unverified.**
  - The variable names in `THEME_VARIABLES` (`src/instagram/selectors.ts`) come from a model of Instagram Web's stylesheet, not from live Instagram.
  - TheGram changes only variables the page defines and whose value is already dark and opaque. A wrong guess therefore leaves a surface unchanged rather than breaking it.
  - If none match on a dark page, only the page background turns black, and the console shows one TheGram warning.
- **Media is unaffected.** Photos, videos and profile pictures are never recolored.
- **On by default, Full OLED.** OLED dark and black menus and dialogs are on from installation (user direction, 2026-12-07). Both can still be turned off in the dashboard.
- **TheGram’s appearance** follows the surface. Settings uses a neobrutalist palette with a warm paper background. The popup, Gallery, and in-page Ghost control use OLED styling.

### Ghost button placement

The Ghost button (`privacy.ghost-button`) has a fixed size in the expanded sidebar and the collapsed rail. It aligns with the More icon and leaves space for native controls. In narrow windows it sits above the bottom tab bar. Pages without detected navigation use the bottom-left corner.

Placement uses Instagram’s navigation markup and the accessible label or icon for More. The two sidebar widths and the transition between them are covered by the synthetic UI audit. Signed-in Instagram layouts still need a live check.

### links-copy-clean-link

Copy clean link for posts and reels: **browser equivalent**.

- **Native share sheet is unchanged.** RyukGram rewrites the link copied by Instagram's own "Copy link". TheGram adds a separate "Copy clean link" button and a popup quick action.
  - Instagram's native "Copy link" still includes tracking parameters.
  - Whether it can be rewritten is tracked as `links.strip-tracking-native`.
  - The dashboard shows this limitation beside the feature.
- **Placement relies on English accessible labels.** The button is placed after the Share icon in the action row. The row is found through the Like and Share icons' accessible labels (`Like`, `Unlike`, `Share`, `Share Post`), which Instagram localizes.
  - With another interface language, feed posts and post pages get the button, with a visible "Copy clean link" label, in a small bar at the end of the post instead.
  - Reels-viewer items, which have no other stable anchor, get no button.
  - Add localized labels to `src/instagram/selectors.ts` to extend placement.
- **Reels viewer only on Reels routes.** Reels-viewer items are recognized only on `/reels/…` and `/reel/…`. Elsewhere, for example in Messages, where the composer heart is also labelled "Like", no reel buttons are added.
- **Reels viewer link source.** Reels-viewer items may not contain a link to themselves. In that case the button copies the page URL, but only when the reel is the one centered in the viewport, which is the one Instagram reflects in the URL. Otherwise it reports "Couldn't find this post's link" instead of copying a wrong link.
- **Carousel position is not kept.** All query parameters are removed, including `img_index`, so the link opens the first carousel item.
- **Stories are not covered.** Story links are tracked as `links.copy-story`.
- **Clipboard.**
  - Writing uses the async Clipboard API inside the click. If Instagram's permissions policy or the browser refuses it, a temporary text area with `execCommand('copy')` is used.
  - If both fail, the button shows an error state and announces "Couldn't copy the link".
  - The copied text is never logged.
  - Both browsers wrote the clean link to the clipboard in the smoke test.
- **Live verification is pending** in both browsers. The fixture markup is modeled on Instagram Web's structure and has not yet been compared with live markup.
