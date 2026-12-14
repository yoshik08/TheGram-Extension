/**
 * Every Instagram selector and accessible-label list lives here, so a layout
 * or wording change on instagram.com can be fixed in one place.
 * Labels are localized by Instagram; only English is listed so far
 * (see COMPATIBILITY.md).
 */

export const LIKE_LABELS = ['Like', 'Unlike'] as const;
export const SHARE_LABELS = ['Share', 'Share Post'] as const;

function labelled(tag: string, labels: readonly string[]): string {
  return labels.map((label) => `${tag}[aria-label="${label}"]`).join(', ');
}

export const SELECTORS = {
  /** Feed posts, post pages and post dialogs. */
  postContainer: 'article',
  likeIcon: labelled('svg', LIKE_LABELS),
  shareIcon: labelled('svg', SHARE_LABELS),
  /** Icons that mark an interactive action; used to recognize action rows. */
  labelledIcon: 'svg[aria-label]',
  permalinkAnchor: 'a[href*="/p/"], a[href*="/reel/"], a[href*="/reels/"], a[href*="/tv/"]',
  video: 'video',
  /** Everything TheGram injects carries this attribute. */
  thegramNode: '[data-thegram]',
} as const;

/**
 * Signed-in account detection (src/instagram/account.ts). Instagram's own
 * navigation bar (the desktop sidebar or the narrow-window bottom bar) is the
 * smallest element holding both the Explore and the Reels link. Its profile
 * entry is a link to `/<username>/` that shows the profile picture. Hrefs are
 * not localized, so this works in every interface language.
 */
export const ACCOUNT_SELECTORS = {
  navAnchor: 'a[href="/explore/"]',
  navCompanion: 'a[href="/reels/"]',
  link: 'a[href]',
  avatar: 'img',
  /** A container holding any of these is page content, not the navigation bar. */
  notNavigation: 'main, article, [role="main"], [role="dialog"]',
} as const;

/** How far up from the Explore link to look for the navigation bar. */
export const NAV_MAX_DEPTH = 12;

/** Single-segment paths that are Instagram pages, not usernames. */
export const RESERVED_ROOT_PATHS: ReadonlySet<string> = new Set([
  'about',
  'accounts',
  'ai',
  'api',
  'ar',
  'challenge',
  'create',
  'developer',
  'direct',
  'directory',
  'emails',
  'explore',
  'graphql',
  'legal',
  'lite',
  'meta_ai',
  'notifications',
  'p',
  'privacy',
  'reel',
  'reels',
  'session',
  'stories',
  'terms',
  'threads',
  'tv',
  'web',
  'your_activity',
]);

/**
 * Instagram's color variables for the OLED dark theme (src/features/oled-theme).
 * Candidates only: names that the page does not define are skipped, and a
 * variable is changed only while its value is already dark. Unverified on
 * live Instagram (see COMPATIBILITY.md, "OLED dark").
 */
export const THEME_VARIABLES = {
  /** Decides whether Instagram is in its dark appearance. */
  pageBackground: '--ig-primary-background',
  /** Page and panel backgrounds: made pure black. */
  backgrounds: [
    '--ig-primary-background',
    '--ig-secondary-background',
    '--ig-banner-background',
    '--web-wash',
    '--surface-background',
    '--card-background',
  ],
  /** Menus, dialogs and popovers: a shade above black, or black with "Full OLED". */
  elevated: ['--ig-elevated-background', '--popover-background'],
} as const;

/** Elements that declare Instagram's dark colors themselves, below <html>. */
export const DARK_SCOPE_SELECTOR = '.__fb-dark-mode, .__ig-dark-mode';

/**
 * Placement of TheGram's ghost button in the bottom-left corner
 * (src/features/ghost-button). The navigation bar comes from
 * findNavigation(); these find the native controls below it in the sidebar
 * (such as More) so the button never covers them.
 */
export const DOCK_SELECTORS = {
  nativeControl: 'a[href], [role="button"], [role="link"], button',
  more: '[aria-label="More" i], [title="More" i], svg[aria-label="Settings" i]',
} as const;

/** An ancestor at least this share of the viewport's height is the sidebar column. */
export const SIDEBAR_HEIGHT_RATIO = 0.85;
/** How far up from the navigation bar to look for the sidebar column. */
export const SIDEBAR_MAX_DEPTH = 8;
/** Native controls inspected below the navigation bar, at most. */
export const SIDEBAR_MAX_CONTROLS = 40;

/**
 * Confirm actions (src/features/confirm-actions). Matched by accessible label
 * or button text, which Instagram localizes: English only so far.
 */
export const CONFIRM_SELECTORS = {
  /** Anything Instagram makes clickable. */
  clickable: 'button, [role="button"], a[role="link"]',
  likeIcon: 'svg[aria-label="Like"]',
  commentField: 'textarea[aria-label^="Add a comment"]',
  dialog: '[role="dialog"]',
  /** A control whose only labelled icon is one of these. */
  repostLabels: ['Repost'] as readonly string[],
  callLabels: ['Audio call', 'Video call', 'Audio Call', 'Video Call', 'Start audio call', 'Start video call'] as readonly string[],
} as const;
/** A follow request row: accept and decline buttons side by side. */
export const ACCEPT_REQUEST_TEXTS: ReadonlySet<string> = new Set(['Confirm']);
export const DECLINE_REQUEST_TEXTS: ReadonlySet<string> = new Set(['Delete']);
export const FOLLOW_TEXTS: ReadonlySet<string> = new Set(['Follow', 'Follow Back']);
export const UNFOLLOW_TEXTS: ReadonlySet<string> = new Set(['Unfollow']);
export const POST_COMMENT_TEXTS: ReadonlySet<string> = new Set(['Post']);

/**
 * Clean feed (src/features/clean-feed). Labels Instagram prints on the items
 * it inserts; English only so far. Matched as the whole text of one element.
 */
export const CLEAN_FEED = {
  sponsoredLabels: ['Sponsored'],
  suggestedPostLabels: ['Suggested for you', 'Suggested posts', 'Suggested Posts'],
  /** Reels Instagram suggests in the feed (feed.hide-suggested-reels). English only, modeled. */
  suggestedReelLabels: ['Suggested reels', 'Suggested Reels', 'Reels for you'],
  /** Instagram's label on posts it marks as made or edited with AI (filter.ai-posts). English only, modeled. */
  aiLabels: ['AI info', 'AI Info', 'Made with AI', 'AI-generated', 'AI generated'],
  suggestedAccountsLabels: ['Suggested for you', 'Suggestions for you', 'Suggested for You'],
  /** Text nodes read from the top of a post when looking for its label. */
  headerTextNodes: 40,
  /** How far up from a "Suggested for you" heading to look for the block it heads. */
  blockMaxDepth: 6,
  /** A suggestions block holds at least this many Follow buttons. */
  blockMinFollowButtons: 2,
  metaAi: '[aria-label*="Meta AI" i]',
  /** Instagram's sensitive-content cover: its heading and its reveal button. English only. */
  sensitiveLabels: ['Sensitive content', 'Sensitive Content'],
  sensitiveRevealTexts: ['See post', 'See photo', 'See video', 'See reel', 'See Post', 'See Photo', 'See Video', 'See Reel'],
  sensitiveMaxDepth: 4,
  /** Stories-tray items, and the badge Instagram puts on a live broadcast. English only. */
  trayItem: 'a[href^="/stories/"]:not([href^="/stories/highlights/"]), [role="button"][aria-label^="Story by"], button[aria-label^="Story by"]',
  liveLabels: ['LIVE', 'Live'],
  threadsLink: 'a[href*="threads.com"], a[href*="threads.net"]',
  /** Instagram's spinner under the Home feed while it fetches more posts. Live, Chrome, 2026-12-14. */
  feedLoader: 'main [role="progressbar"][data-visualcompletion="loading-state"]',
} as const;

/**
 * Video speed (src/features/video-speed). The button sits beside Instagram's
 * own audio (mute) control, found by its accessible label, so it stays clear
 * of the tagged-people button and the reel caption in the other corner.
 */
export const VIDEO_SELECTORS = {
  /**
   * A grid tile's hover preview (Explore, profile grids): the video sits in a link to its post. Feed
   * videos are in such links too, but inside an <article>; a post opened in a dialog is a real player.
   * Live, 2026-12-10.
   */
  previewLink: 'a[href*="/p/"], a[href*="/reel/"]',
  realPlayer: 'article, [role="dialog"]',
  /** Only the mute toggle, never an audio credit link such as "Original audio". English labels. */
  audioControl:
    '[role="button"][aria-label="Toggle audio"], button[aria-label="Toggle audio"], svg[aria-label="Audio is muted"], svg[aria-label="Audio is playing"]',
} as const;
/** Gap between Instagram's audio control and the speed button, px. */
export const VIDEO_CONTROL_GAP = 8;

/**
 * Instagram Web's JSON endpoints (src/instagram/media-api.ts), called only on
 * a user's click. Modeled on what the web client requests; not captured live.
 * The app id is the public identifier Instagram Web sends with every API
 * request; it is not a credential.
 */
export const MEDIA_API = {
  appId: '936619743392459',
  mediaInfo: (pk: string) => `/api/v1/media/${encodeURIComponent(pk)}/info/`,
  profileInfo: (username: string) => `/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`,
  userFeed: (userId: string, count: number, maxId: string | null) =>
    `/api/v1/feed/user/${encodeURIComponent(userId)}/?count=${count}${maxId ? `&max_id=${encodeURIComponent(maxId)}` : ''}`,
  userTags: (userId: string, count: number, maxId: string | null) =>
    `/api/v1/usertags/${encodeURIComponent(userId)}/feed/?count=${count}${maxId ? `&max_id=${encodeURIComponent(maxId)}` : ''}`,
  friendships: (userId: string, kind: 'followers' | 'following', count: number, maxId: string | null) =>
    `/api/v1/friendships/${encodeURIComponent(userId)}/${kind}/?count=${count}${maxId ? `&max_id=${encodeURIComponent(maxId)}` : ''}`,
} as const;

/**
 * Profile pages (src/features/profile-tools). Modeled, not captured. The
 * profile is read from the URL (not localized); the header is the page's
 * <header> inside <main>. Abbreviated counts ("12.5K") carry the exact number
 * in their title attribute.
 */
export const PROFILE = {
  header: 'main header, [role="main"] header',
  /** Elements that may hold the username as their whole text. */
  usernameCandidates: 'h2, h1, span, a, div',
  /** An exact count as Instagram writes it in a title: "12,534", "12.534", "12 534", "1042". */
  exactCount: /^\d{1,3}(?:[,.\u00a0\u202f ]\d{3})+$|^\d+$/,
  titled: '[title]',
  /** Highlight cover images on the profile. */
  highlightCover: 'a[href^="/stories/highlights/"] img',
  /** Second path segments that are still the profile page. */
  profileTabs: ['reels', 'tagged', 'saved', 'feed', 'igtv', 'guides'],
} as const;

/**
 * Simplify Instagram (src/features/simplify). Navigation entries are found by
 * href (not localized) inside the navigation bar from findNavigation(); Create
 * and the call buttons by English labels. Modeled, not captured.
 */
export const SIMPLIFY = {
  reelsLink: 'a[href="/reels/"]',
  exploreLink: 'a[href="/explore/"]',
  homeLink: 'a[href="/"]',
  messagesLink: 'a[href^="/direct/"]',
  /** "Post" is the label seen on live Instagram on 2026-12-09; "New post" and "Create" are older ones. Searched inside the sidebar only. */
  createIcon: 'svg[aria-label="New post"], svg[aria-label="Create"], svg[aria-label="Post"]',
  searchIcon: 'svg[aria-label="Search"]',
  notificationsIcon: 'svg[aria-label="Notifications"]',
  callIcon: 'svg[aria-label="Audio call"], svg[aria-label="Video call"], svg[aria-label="Audio Call"], svg[aria-label="Video Call"], svg[aria-label="Start audio call"], svg[aria-label="Start video call"]',
  clickable: 'a[href], button, [role="button"], [role="link"]',
  repostIcon: 'svg[aria-label="Repost"]',
  /** Save (bookmark) and Share buttons on posts and reels (ui.post-reel-buttons). English labels. */
  saveIcon: 'svg[aria-label="Save"], svg[aria-label="Remove"]',
  shareIcon: 'svg[aria-label="Share"], svg[aria-label="Share Post"]',
  /** Keys that move between reels in the Reels viewer (reels.disable-scrolling). */
  reelScrollKeys: ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Spacebar', 'Home', 'End'],
  /** How far up from a nav link to widen to its item wrapper. */
  itemMaxDepth: 3,
  /** Pages Messages-only mode covers. */
  feedPaths: ['/', '/explore/', '/reels/'],
} as const;

/**
 * The story viewer (src/features/story-tools). Story items are read from the
 * URL: /stories/<username>/<media id>/ and /stories/highlights/<id>/. For
 * highlights the shown media element is the fallback. Modeled, not captured.
 */
export const STORIES = {
  /** Media shown in the viewer, largest first by area when several match. */
  media: '[role="dialog"] img[srcset], [role="dialog"] video, section img[srcset], section video',
} as const;

/**
 * The message box of a conversation (src/features/dm-templates): an editable
 * textbox in a thread. Matched by role and editability, then by an English
 * label when several exist. Modeled, not captured.
 */
export const COMPOSER = {
  textbox: '[role="textbox"][contenteditable="true"], div[contenteditable="true"][aria-label]',
  preferredLabel: /^message/i,
  /** Message boxes live on these paths only. */
  pathPrefix: '/direct/',
} as const;

/**
 * Chat backgrounds (src/features/chat-backgrounds). Instagram draws a
 * conversation on its own opaque layers, which cover a background set on the
 * pane beneath them (owner's report, 2026-12-14: Dusk chosen, every pixel of
 * the pane stayed rgb(0, 0, 0)). Those layers are found by hit-testing points
 * in the message area, never by class names; a layer counts when it spans
 * most of that area, so message bubbles and menus are never matched.
 */
export const CHAT_PANE = {
  /** Points tested in the message area, as fractions of its width and height. */
  samples: [
    [0.3, 0.25],
    [0.5, 0.5],
    [0.7, 0.75],
  ] as ReadonlyArray<readonly [number, number]>,
  /** A layer covers the message area when it is at least these shares of its width and height. */
  minWidth: 0.6,
  minHeight: 0.4,
  /** Smaller message areas (still laying out) are not tested. */
  minSide: 40,
} as const;

/**
 * Instagram's own More menu (src/features/instagram-menu): the popup that
 * holds the Settings link (/accounts/edit/) and Your activity. Found by href,
 * which is not localized. Modeled, not captured.
 */
export const MORE_MENU = {
  settingsLink: 'a[href="/accounts/edit/"], a[href^="/accounts/edit"]',
  companion: 'a[href^="/your_activity"], a[href$="/saved/"]',
  /** How far up from the Settings link to look for the menu holding its companion. */
  maxDepth: 6,
  /** Containers that are page content, never the menu. */
  notMenu: 'body, main, [role="main"], article, header',
} as const;

/** Minimum labelled icons for an element to count as an action row. */
export const ACTION_ROW_MIN_ICONS = 3;

/** How far up from an action icon to look for a reel's video container. */
export const REEL_UNIT_MAX_DEPTH = 25;

/**
 * Fewer distractions (src/features/distractions). Modeled, not captured from
 * live Instagram. Paths are not localized; the count and story labels are
 * English only so far.
 */
export const DISTRACTIONS = {
  /** "1,234 likes", "Liked by x and others": both link to the post's liked_by page. */
  likedByLink: 'a[href*="/liked_by/"]',
  /** The whole text of a count Instagram prints: "1,204", "12.5K", "3 likes", "1,024 views". */
  countPattern: /^[\d][\d,. \s]*\s?[KMB]?(\s+(likes?|views?|plays?|comments?|reposts?))?$/i,
  /** Action icons whose count sits right beside them (reels column, post action row). */
  countActionIcon:
    'svg[aria-label="Like"], svg[aria-label="Unlike"], svg[aria-label="Comment"], svg[aria-label="Share"], svg[aria-label="Share Post"], svg[aria-label="Repost"]',
  /** How far up from a count to look for its action icon, and from a liked_by link for its line. */
  countMaxDepth: 3,
  /** Items in the stories tray at the top of Home. Highlights on profiles are excluded by path. */
  storyItem: 'a[href^="/stories/"]:not([href^="/stories/highlights/"]), [role="button"][aria-label^="Story by"], button[aria-label^="Story by"]',
  /** Story highlights on profiles. */
  highlightItem: 'a[href^="/stories/highlights/"]',
  /** How far up from the common ancestor of the story items the tray may extend. */
  trayMaxDepth: 3,
  /** The Explore grid lives at exactly this path; /explore/search/ and /explore/tags/… stay. */
  explorePaths: ['/explore/', '/explore'],
  /** A gesture inside a post this recently lets its video play. */
  gestureWindowMs: 1500,
  /**
   * Social context (feed.hide-social-context): lines naming people you know,
   * such as "Followed by alex, sam and 3 others" on profiles and suggestions,
   * or "alex liked this" on posts and reels. Matched as the whole text of a
   * short element, English only, modeled.
   */
  socialContextPattern: /^(Followed by\s.+|.+\s(liked|commented on|shared|reposted) this)$/i,
  socialContextMaxLength: 160,
} as const;

/**
 * Sidebar order (nav.tab-order, src/features/simplify). Entries are found by
 * href, which is not localized; the profile entry is the account link found
 * by findNavigation's account detection. Modeled, not captured.
 */
export const NAV_ORDER = {
  messages: 'a[href^="/direct/"]',
  home: 'a[href="/"]',
  explore: 'a[href="/explore/"]',
  reels: 'a[href="/reels/"]',
  notifications: 'svg[aria-label="Notifications"]',
  /** How far up from an entry to look for the element that is a child of the entries' list. */
  maxDepth: 6,
} as const;

/**
 * Accent color (theme.colors, theme.icons). Instagram Web's color variables
 * for buttons and links, modeled on the --ig-* names the OLED theme already
 * relies on. Names the page does not define do nothing.
 */
export const ACCENT_VARIABLES = {
  button: ['--ig-primary-button', '--ig-primary-button-hover', '--ig-link', '--ig-colors-button-primary-background', '--ig-badge'],
  /** Instagram's sidebar entries (for tinted icons): the links in the navigation bar. */
  navIcon: 'svg',
} as const;

/**
 * Ghost mode's page controls (src/features/ghost-mode/page.ts). Chats and
 * stories are identified by their addresses; the other person in a chat by
 * the first profile link in the conversation. Labels English, modeled.
 */
export const GHOST_PAGE = {
  /** Rows of the inbox list, one link per conversation. */
  inboxRow: 'a[href^="/direct/t/"]',
  /** Profile links in a conversation; the first names the other person. */
  threadProfileLink: 'main a[href^="/"]',
  /** Profile links inside these are the inbox, its Notes or the messages, never the chat's header. */
  notPeerContainer: '[role="list"], [role="listitem"], [role="grid"], [role="row"], ul, nav, [role="navigation"]',
  /**
   * The conversation's header, found from its info button (seen live on
   * 2026-12-09: the button sits in a group with Audio Call and Video Call, and
   * the header holds the chat's title in an h2).
   */
  threadInfoIcon: 'svg[aria-label="Conversation information"]',
  threadTitle: 'h2',
  /** Stories-tray items; the owner from the href or the "Story by …" label. */
  trayItem: 'a[href^="/stories/"]:not([href^="/stories/highlights/"]), [role="button"][aria-label^="Story by"], button[aria-label^="Story by"]',
  /** The Send button of a conversation's message box, by text or icon label. */
  sendTexts: ['Send'] as readonly string[],
  sendIcon: 'svg[aria-label="Send"]',
  /** The story viewer's Next control and its reply field. */
  storyNext: 'svg[aria-label="Next"]',
  storyReplyField: 'textarea[placeholder^="Reply to"], [role="textbox"][aria-label^="Reply to"], textarea[aria-label^="Reply to"]',
  storyLikeIcon: 'svg[aria-label="Like"]',
} as const;

/**
 * Chat tools (src/features/chat-tools). Conversations are found by their
 * /direct/t/<id>/ links (not localized); Instagram's Share dialog and the
 * Notes tray by English texts. Modeled, not captured.
 */
export const CHAT_TOOLS = {
  inboxRow: 'a[href^="/direct/t/"]',
  /**
   * Live Instagram (2026-12-09) draws inbox rows as div[role=button] without a
   * link, inside the inbox column (role=navigation). A row is matched by its
   * title, its first piece of text, which equals the open chat's h2.
   */
  inboxColumn: '[role="navigation"]',
  inboxRowButton: 'div[role="button"]',
  /** The inbox's "Messages" heading; the Notes tray is the block right before its row. */
  messagesHeadings: ['Messages'] as readonly string[],
  /** A dialog is the Share list when its heading reads one of these. */
  shareTitles: ['Share', 'Send to', 'Share to'] as readonly string[],
  /** Rows of the Share list: clickable elements showing a picture. */
  shareRow: '[role="button"], button, label, [role="checkbox"], [role="listitem"]',
  /** The Notes tray at the top of the inbox, recognized by its own entry's text. */
  notesLabels: ['Your note', 'Leave a note', 'Share a thought', 'Note...'] as readonly string[],
  notesMaxDepth: 5,
  /** A reel someone shared in a chat: a link to the reel inside the message list. */
  sharedReel: 'a[href^="/reel/"], a[href^="/reels/"]',
  /** How far up from the reel link to look for the message bubble. */
  bubbleMaxDepth: 4,
} as const;

/**
 * Account lists in dialogs (src/features/list-filter): followers, following,
 * likes and story viewers. A dialog counts as such a list when it shows at
 * least `minRows` distinct profile links. Modeled, not captured.
 */
export const ACCOUNT_LIST = {
  dialog: '[role="dialog"]',
  profileLink: 'a[href^="/"]',
  minRows: 3,
  /** How far up from the rows' common container the scrolling element may be. */
  rowMaxDepth: 6,
} as const;

/**
 * Follow requests (src/features/follow-requests). The profile header's
 * button says "Requested" while a request is pending. English, modeled.
 */
export const FOLLOW_STATE = {
  requested: ['Requested'] as readonly string[],
  /** Only "Following" means following: Instagram also shows Message beside Follow on profiles you do not follow. */
  following: ['Following'] as readonly string[],
  follow: ['Follow', 'Follow Back'] as readonly string[],
  /** Wait after a click for Instagram to change the button. */
  settleMs: 1500,
} as const;

/**
 * Instagram's notifications panel (src/features/notification-history): the
 * side panel or page headed "Notifications". A row is the largest element
 * around one account's profile link holding no other account's link.
 * English heading, modeled.
 */
export const NOTIFICATIONS = {
  titles: ['Notifications'] as readonly string[],
  headingCandidates: 'h1, h2, h3, [role="heading"], span, div',
  /** How far up from the heading the panel may extend. */
  panelMaxDepth: 6,
  /** Rows longer than this are not notifications. */
  maxText: 300,
  /**
   * Each notification's age ("1h", "2d"). Live (2026-12-10): one <abbr> per row and no <time>; a row
   * holds several profile links (every name of a grouped notification, people mentioned in a comment).
   */
  age: 'abbr, time',
} as const;

/** Voice-clip (microphone) button in a conversation's message box (confirm.voice-message). English, modeled. */
export const VOICE_CLIP_LABELS: readonly string[] = ['Voice Clip', 'Voice clip', 'Voice message', 'Record voice message', 'Record a voice clip'];
