/**
 * Feature metadata and settings definitions. No DOM or Instagram code here:
 * the popup, dashboard and content script all import this file.
 * Keep FEATURES.md in step with these entries.
 */
import type { CategoryMeta, FeatureMeta, OptionGroup, SettingDefinition } from '../core/settings/types';

/**
 * Sections of the dashboard, grouped by where a feature acts on Instagram
 * (2026-12-10 reorganization). Order is display order.
 */
export const CATEGORIES: readonly CategoryMeta[] = [
  { id: 'privacy', name: 'Privacy and safety', summary: 'Control what other people see you do, and confirm actions before they happen.' },
  { id: 'feed', name: 'Feed and Explore', summary: 'Choose what shows up on Home and Explore: ads, suggestions, counts and topics.' },
  { id: 'playback', name: 'Reels and video', summary: 'Speed, seeking and muting for every video, plus auto-scroll and daily limits for Reels.' },
  { id: 'stories', name: 'Stories', summary: 'Copy, download and pace the stories you watch.' },
  { id: 'messages', name: 'Messages', summary: 'Tidy your inbox, hide or pin chats, and send saved replies.' },
  { id: 'profiles', name: 'Profiles and activity', summary: 'Extra details on profiles, notes, changes to people you watch, and your own activity.' },
  { id: 'downloads', name: 'Downloads and links', summary: 'Save posts, reels and audio, view photos in full size, and share clean links.' },
  { id: 'layout', name: 'Layout', summary: 'Hide parts of Instagram you never use and choose where it opens.' },
  { id: 'appearance', name: 'Appearance', summary: 'Colors, fonts and dates. OLED dark is always on.' },
];

/** Display order inside each section; features not listed follow in catalog order. */
export const FEATURE_ORDER: readonly string[] = [
  'ghostMode', 'ghostButton', 'confirmActions',
  'cleanFeed', 'contentFilters', 'distractions',
  'videoControls', 'videoSpeed', 'reelAutoScroll', 'reelLimits',
  'storyTools',
  'chatTools', 'dmTemplates', 'chatBackgrounds',
  'profileTools', 'watchlist', 'followerAnalysis', 'followRequests', 'notificationHistory', 'listFilter',
  'downloads', 'photoViewer', 'copyCleanLink', 'directLinks',
  'simplify', 'startPage', 'instagramMenu',
  'oledTheme', 'accentColor', 'instagramFont', 'exactDates',
];

/** Sub-headings inside the longer feature cards. Settings not listed come first. */
export const OPTION_GROUPS: Readonly<Record<string, readonly OptionGroup[]>> = {
  ghostMode: [
    { label: 'What to hold back', settings: ['ghostMode.storySeen', 'ghostMode.dmRead', 'ghostMode.typing', 'ghostMode.recentSearch'] },
    { label: 'Exceptions', settings: ['ghostMode.exceptions', 'ghostMode.chatButton', 'ghostMode.readOnReply'] },
    { label: 'On this computer only', settings: ['ghostMode.localRead', 'ghostMode.dimWatched'] },
  ],
  cleanFeed: [
    { label: 'Ads and suggestions', settings: ['cleanFeed.sponsored', 'cleanFeed.suggestedPosts', 'cleanFeed.suggestedAccounts', 'cleanFeed.suggestedReels', 'cleanFeed.lives'] },
    { label: 'AI and other apps', settings: ['cleanFeed.metaAi', 'cleanFeed.aiPosts', 'cleanFeed.threads'] },
    { label: 'Covers', settings: ['cleanFeed.sensitive'] },
    { label: 'End of the feed', settings: ['cleanFeed.endNote'] },
  ],
  distractions: [
    { label: 'Home', settings: ['distractions.homeFeed', 'distractions.storiesTray', 'distractions.autoplay'] },
    { label: 'Everywhere', settings: ['distractions.counts', 'distractions.socialContext', 'distractions.exploreGrid', 'distractions.highlights'] },
  ],
  contentFilters: [
    { label: 'Words and accounts', settings: ['contentFilters.words', 'contentFilters.accounts', 'contentFilters.inReels', 'contentFilters.inStories'] },
    { label: 'Like counts', settings: ['contentFilters.maxLikes', 'contentFilters.minLikes'] },
  ],
  simplify: [
    { label: 'Sidebar', settings: ['simplify.reelsTab', 'simplify.exploreTab', 'simplify.createTab', 'simplify.navOrder'] },
    { label: 'Buttons on posts and reels', settings: ['simplify.repostButton', 'simplify.saveButton', 'simplify.shareButton'] },
    { label: 'Reels', settings: ['simplify.lockReels'] },
    { label: 'Messages', settings: ['simplify.callButtons', 'simplify.messagesOnly', 'simplify.messagesOnlySchedule'] },
  ],
  videoControls: [
    { label: 'Controls', settings: ['videoControls.seekBar', 'videoControls.pip', 'videoControls.keys', 'videoControls.alwaysMute'] },
    { label: 'Details on reels', settings: ['videoControls.reelDate', 'videoControls.reelMusic'] },
  ],
  reelLimits: [
    { label: 'Limits', settings: ['reelLimits.weekdayMinutes', 'reelLimits.weekendMinutes', 'reelLimits.reels'] },
    { label: 'Behavior', settings: ['reelLimits.strict', 'reelLimits.timer'] },
  ],
  downloads: [
    { label: 'Where buttons appear', settings: ['downloads.inPosts', 'downloads.inReels', 'downloads.audio', 'downloads.voice'] },
    { label: 'Files', settings: ['downloads.naming', 'downloads.folder', 'downloads.history'] },
  ],
  storyTools: [
    { label: 'Buttons', settings: ['storyTools.copyLink', 'storyTools.download', 'storyTools.mentions'] },
    { label: 'Playback', settings: ['storyTools.holdAtEnd', 'storyTools.advance'] },
    { label: 'Your own stories', settings: ['storyTools.archiveOwn'] },
  ],
  profileTools: [
    { label: 'Menu', settings: ['profileTools.menu', 'profileTools.bulk'] },
    { label: 'On the profile', settings: ['profileTools.fullCounts', 'profileTools.gridStats', 'profileTools.followsYou', 'profileTools.notes'] },
    { label: 'History', settings: ['profileTools.visitHistory'] },
  ],
  confirmActions: [
    { label: 'Posts and reels', settings: ['confirmActions.likes', 'confirmActions.comments', 'confirmActions.reposts'] },
    { label: 'Stories', settings: ['confirmActions.storyLikes'] },
    { label: 'People', settings: ['confirmActions.follows', 'confirmActions.unfollows', 'confirmActions.requests'] },
    { label: 'Messages', settings: ['confirmActions.calls', 'confirmActions.voice'] },
  ],
};

export const COPY_CLEAN_LINK = {
  id: 'copyCleanLink',
  enabled: 'copyCleanLink.enabled',
  inPosts: 'copyCleanLink.inPosts',
  inReels: 'copyCleanLink.inReels',
} as const;

export const OLED_THEME = {
  id: 'oledTheme',
  /** Not a setting since 2026-12-07: OLED dark is always on, Full OLED. */
  enabled: 'oledTheme.enabled',
} as const;

export const GHOST_MODE = {
  id: 'ghostMode',
  enabled: 'ghostMode.enabled',
  storySeen: 'ghostMode.storySeen',
  dmRead: 'ghostMode.dmRead',
  typing: 'ghostMode.typing',
  recentSearch: 'ghostMode.recentSearch',
  exceptions: 'ghostMode.exceptions',
  chatButton: 'ghostMode.chatButton',
  readOnReply: 'ghostMode.readOnReply',
  dimWatched: 'ghostMode.dimWatched',
  localRead: 'ghostMode.localRead',
} as const;

export const INSTAGRAM_MENU = {
  id: 'instagramMenu',
  enabled: 'instagramMenu.enabled',
} as const;

export const START_PAGE = {
  id: 'startPage',
  enabled: 'startPage.enabled',
  page: 'startPage.page',
} as const;

export const EXACT_DATES = {
  id: 'exactDates',
  enabled: 'exactDates.enabled',
  format: 'exactDates.format',
  keepRecent: 'exactDates.keepRecent',
} as const;

export const WATCHLIST = {
  id: 'watchlist',
  enabled: 'watchlist.enabled',
  button: 'watchlist.button',
  notice: 'watchlist.notice',
  daily: 'watchlist.daily',
} as const;

export const PHOTO_VIEWER = {
  id: 'photoViewer',
  enabled: 'photoViewer.enabled',
} as const;

export const FONT = {
  id: 'instagramFont',
  enabled: 'instagramFont.enabled',
  family: 'instagramFont.family',
} as const;

export const DIRECT_LINKS = {
  id: 'directLinks',
  enabled: 'directLinks.enabled',
  stripTracking: 'directLinks.stripTracking',
} as const;

export const GHOST_BUTTON = {
  id: 'ghostButton',
  enabled: 'ghostButton.enabled',
} as const;

export const CLEAN_FEED = {
  id: 'cleanFeed',
  enabled: 'cleanFeed.enabled',
  sponsored: 'cleanFeed.sponsored',
  suggestedPosts: 'cleanFeed.suggestedPosts',
  suggestedAccounts: 'cleanFeed.suggestedAccounts',
  metaAi: 'cleanFeed.metaAi',
  threads: 'cleanFeed.threads',
  sensitive: 'cleanFeed.sensitive',
  lives: 'cleanFeed.lives',
  suggestedReels: 'cleanFeed.suggestedReels',
  aiPosts: 'cleanFeed.aiPosts',
  endNote: 'cleanFeed.endNote',
} as const;

export const DISTRACTIONS = {
  id: 'distractions',
  enabled: 'distractions.enabled',
  counts: 'distractions.counts',
  storiesTray: 'distractions.storiesTray',
  autoplay: 'distractions.autoplay',
  exploreGrid: 'distractions.exploreGrid',
  homeFeed: 'distractions.homeFeed',
  highlights: 'distractions.highlights',
  socialContext: 'distractions.socialContext',
} as const;

export const CONTENT_FILTERS = {
  id: 'contentFilters',
  enabled: 'contentFilters.enabled',
  words: 'contentFilters.words',
  accounts: 'contentFilters.accounts',
  inReels: 'contentFilters.inReels',
  inStories: 'contentFilters.inStories',
  maxLikes: 'contentFilters.maxLikes',
  minLikes: 'contentFilters.minLikes',
} as const;

export const SIMPLIFY = {
  id: 'simplify',
  enabled: 'simplify.enabled',
  reelsTab: 'simplify.reelsTab',
  exploreTab: 'simplify.exploreTab',
  createTab: 'simplify.createTab',
  callButtons: 'simplify.callButtons',
  messagesOnly: 'simplify.messagesOnly',
  messagesOnlySchedule: 'simplify.messagesOnlySchedule',
  repostButton: 'simplify.repostButton',
  navOrder: 'simplify.navOrder',
  saveButton: 'simplify.saveButton',
  shareButton: 'simplify.shareButton',
  lockReels: 'simplify.lockReels',
} as const;

/** Sidebar orders for simplify.navOrder: index = stored value, entries listed first in that order. */
export const NAV_ORDERS: ReadonlyArray<{ value: number; label: string; first: readonly ('messages' | 'profile' | 'notifications' | 'reels' | 'explore')[] }> = [
  { value: 0, label: 'Instagram’s order', first: [] },
  { value: 1, label: 'Messages first', first: ['messages'] },
  { value: 2, label: 'Messages, then notifications', first: ['messages', 'notifications'] },
  { value: 3, label: 'Profile, then messages', first: ['profile', 'messages'] },
  { value: 4, label: 'Reels and Explore first', first: ['reels', 'explore'] },
];

export const ACCENT = {
  id: 'accentColor',
  enabled: 'accentColor.enabled',
  color: 'accentColor.color',
  icons: 'accentColor.icons',
} as const;

/** Accent colors: index = stored value. Bright enough on black; dark text is used on top of them. */
export const ACCENT_COLORS: ReadonlyArray<{ value: number; label: string; color: string; hover: string }> = [
  { value: 1, label: 'Violet', color: '#8b7bff', hover: '#a397ff' },
  { value: 2, label: 'Pink', color: '#ff5fa2', hover: '#ff82b7' },
  { value: 3, label: 'Green', color: '#2fd27a', hover: '#5ade95' },
  { value: 4, label: 'Orange', color: '#ff8a3d', hover: '#ffa366' },
  { value: 5, label: 'Yellow', color: '#ffd23f', hover: '#ffdd6b' },
  { value: 6, label: 'Red', color: '#ff4d4d', hover: '#ff7070' },
  { value: 7, label: 'White', color: '#f4f4f6', hover: '#ffffff' },
];

export const VIDEO_SPEED = {
  id: 'videoSpeed',
  enabled: 'videoSpeed.enabled',
  remember: 'videoSpeed.remember',
} as const;

export const VIDEO_CONTROLS = {
  id: 'videoControls',
  enabled: 'videoControls.enabled',
  seekBar: 'videoControls.seekBar',
  pip: 'videoControls.pip',
  alwaysMute: 'videoControls.alwaysMute',
  reelDate: 'videoControls.reelDate',
  reelMusic: 'videoControls.reelMusic',
  keys: 'videoControls.keys',
} as const;

export const REEL_AUTOSCROLL = {
  id: 'reelAutoScroll',
  enabled: 'reelAutoScroll.enabled',
  plays: 'reelAutoScroll.plays',
  skipSponsored: 'reelAutoScroll.skipSponsored',
} as const;

export const REEL_LIMITS = {
  id: 'reelLimits',
  enabled: 'reelLimits.enabled',
  weekdayMinutes: 'reelLimits.weekdayMinutes',
  weekendMinutes: 'reelLimits.weekendMinutes',
  reels: 'reelLimits.reels',
  strict: 'reelLimits.strict',
  timer: 'reelLimits.timer',
} as const;

export const DOWNLOADS = {
  id: 'downloads',
  enabled: 'downloads.enabled',
  inPosts: 'downloads.inPosts',
  inReels: 'downloads.inReels',
  folder: 'downloads.folder',
  history: 'downloads.history',
  audio: 'downloads.audio',
  voice: 'downloads.voice',
  naming: 'downloads.naming',
} as const;

export const STORY_TOOLS = {
  id: 'storyTools',
  enabled: 'storyTools.enabled',
  copyLink: 'storyTools.copyLink',
  download: 'storyTools.download',
  mentions: 'storyTools.mentions',
  holdAtEnd: 'storyTools.holdAtEnd',
  advance: 'storyTools.advance',
  archiveOwn: 'storyTools.archiveOwn',
} as const;

export const CHAT_BACKGROUNDS = {
  id: 'chatBackgrounds',
  enabled: 'chatBackgrounds.enabled',
  default: 'chatBackgrounds.default',
} as const;

/**
 * Chat background presets: index = stored value (never renumber). Dark, so
 * Instagram's light text stays readable (tests/chat-backgrounds.test.ts checks
 * the contrast), with a tint strong enough to tell apart from Pure black; the
 * first versions faded from near-black to black and looked like no change.
 */
export const CHAT_BACKGROUND_PRESETS: ReadonlyArray<{ value: number; label: string; css: string }> = [
  { value: 0, label: 'Instagram’s own', css: '' },
  { value: 1, label: 'Pure black', css: '#000' },
  { value: 2, label: 'Midnight', css: 'linear-gradient(160deg, #15234f 0%, #0a1229 45%, #020308 100%)' },
  { value: 3, label: 'Forest', css: 'linear-gradient(160deg, #10392a 0%, #081c14 45%, #010504 100%)' },
  { value: 4, label: 'Dusk', css: 'linear-gradient(160deg, #3d1849 0%, #1d0b25 45%, #060208 100%)' },
  { value: 5, label: 'Ocean', css: 'linear-gradient(160deg, #073646 0%, #031b23 45%, #010608 100%)' },
  { value: 6, label: 'Ember', css: 'linear-gradient(160deg, #45190a 0%, #210c05 45%, #070201 100%)' },
];

export const CHAT_TOOLS = {
  id: 'chatTools',
  enabled: 'chatTools.enabled',
  hiddenChats: 'chatTools.hiddenChats',
  pinned: 'chatTools.pinned',
  foldReels: 'chatTools.foldReels',
  hideNotes: 'chatTools.hideNotes',
} as const;

export const LIST_FILTER = {
  id: 'listFilter',
  enabled: 'listFilter.enabled',
} as const;

export const FOLLOW_REQUESTS = {
  id: 'followRequests',
  enabled: 'followRequests.enabled',
  warning: 'followRequests.warning',
} as const;

export const NOTIFICATION_HISTORY = {
  id: 'notificationHistory',
  enabled: 'notificationHistory.enabled',
} as const;

export const DM_TEMPLATES = {
  id: 'dmTemplates',
  enabled: 'dmTemplates.enabled',
} as const;

export const PROFILE_TOOLS = {
  id: 'profileTools',
  enabled: 'profileTools.enabled',
  menu: 'profileTools.menu',
  fullCounts: 'profileTools.fullCounts',
  visitHistory: 'profileTools.visitHistory',
  followsYou: 'profileTools.followsYou',
  bulk: 'profileTools.bulk',
  gridStats: 'profileTools.gridStats',
  notes: 'profileTools.notes',
} as const;

export const FOLLOWER_ANALYSIS = {
  id: 'followerAnalysis',
  enabled: 'followerAnalysis.enabled',
} as const;

export const CONFIRM_ACTIONS = {
  id: 'confirmActions',
  enabled: 'confirmActions.enabled',
  likes: 'confirmActions.likes',
  storyLikes: 'confirmActions.storyLikes',
  follows: 'confirmActions.follows',
  unfollows: 'confirmActions.unfollows',
  comments: 'confirmActions.comments',
  reposts: 'confirmActions.reposts',
  calls: 'confirmActions.calls',
  requests: 'confirmActions.requests',
  voice: 'confirmActions.voice',
} as const;

const minutes = (values: readonly number[]) =>
  values.map((value) => ({ value, label: value === 0 ? 'No limit' : value < 60 ? `${value} minutes` : value === 60 ? '1 hour' : `${value / 60} hours` }));

const choice = (
  featureId: string,
  id: string,
  label: string,
  description: string,
  defaultValue: number,
  choices: readonly { value: number; label: string }[],
  requires?: string,
  keywords: readonly string[] = [],
): SettingDefinition => ({ id, featureId, type: 'choice', default: defaultValue, choices, label, description, requires, keywords });

const toggle = (
  featureId: string,
  id: string,
  label: string,
  description: string,
  defaultValue: boolean,
  requires?: string,
  keywords: readonly string[] = [],
): SettingDefinition => ({ id, featureId, type: 'toggle', default: defaultValue, label, description, requires, keywords });

export const FEATURES: readonly FeatureMeta[] = [
  {
    id: COPY_CLEAN_LINK.id,
    name: 'Copy clean link',
    category: 'downloads',
    summary:
      'Adds a button beside posts and reels that copies a short link without tracking parameters such as igsh and utm_source.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      "Instagram's own Copy link still adds tracking. Button placement uses English labels; other languages show the button at the end of each post and not in the Reels viewer.",
    masterSetting: COPY_CLEAN_LINK.enabled,
    keywords: ['share', 'url', 'clipboard', 'tracking', 'igsh', 'utm', 'privacy', 'permalink'],
    settings: [
      {
        id: COPY_CLEAN_LINK.enabled,
        featureId: COPY_CLEAN_LINK.id,
        type: 'toggle',
        default: true,
        label: 'Copy clean link',
        description:
          'Copy post and reel links as https://www.instagram.com/p/… with every tracking parameter removed.',
        keywords: ['share', 'url', 'clipboard', 'tracking', 'igsh', 'utm'],
      },
      {
        id: COPY_CLEAN_LINK.inPosts,
        featureId: COPY_CLEAN_LINK.id,
        type: 'toggle',
        default: true,
        label: 'Show beside feed posts',
        description: 'Place the button after the Share icon of posts in your feed and on post pages.',
        requires: COPY_CLEAN_LINK.enabled,
        keywords: ['feed', 'post', 'button'],
      },
      {
        id: COPY_CLEAN_LINK.inReels,
        featureId: COPY_CLEAN_LINK.id,
        type: 'toggle',
        default: true,
        label: 'Show beside reels',
        description: 'Place the button in the action column of reels in the Reels viewer.',
        requires: COPY_CLEAN_LINK.enabled,
        keywords: ['reels', 'video', 'button'],
      },
    ],
  },
  {
    id: GHOST_MODE.id,
    name: 'Ghost mode',
    category: 'privacy',
    summary:
      'Stops this browser from telling others that you viewed their story, read their messages or are typing, wherever TheGram recognizes the signal.',
    feasibility: 'partial support',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Checked in Chrome on Instagram (2026-12-10): a second account did not see the views or reads held back. Not yet checked in Firefox. Instagram may also report activity in ways TheGram cannot see, such as from a background worker. Reload open Instagram tabs after installing or updating TheGram.',
    masterSetting: GHOST_MODE.enabled,
    keywords: ['ghost', 'anonymous', 'incognito', 'invisible', 'stealth', 'seen', 'privacy', 'hide', 'viewer list'],
    settings: [
      {
        id: GHOST_MODE.enabled,
        featureId: GHOST_MODE.id,
        type: 'toggle',
        default: false,
        label: 'Ghost mode',
        description:
          'Hold back story views, read receipts and typing signals (choose which in its options). Viewing and messaging keep working.',
        keywords: ['ghost', 'anonymous', 'incognito', 'stealth'],
      },
      {
        id: GHOST_MODE.storySeen,
        featureId: GHOST_MODE.id,
        type: 'toggle',
        default: true,
        label: 'Hide story views',
        description: 'Do not send the signal that adds you to a story’s viewer list.',
        requires: GHOST_MODE.enabled,
        keywords: ['story', 'stories', 'seen', 'viewer', 'views', 'anonymous story'],
      },
      {
        id: GHOST_MODE.dmRead,
        featureId: GHOST_MODE.id,
        type: 'toggle',
        default: true,
        label: 'Hide read receipts',
        description:
          'Do not send the signal that tells others you read their messages. Chats may stay unread in your own inbox too.',
        requires: GHOST_MODE.enabled,
        keywords: ['read receipts', 'seen', 'messages', 'dm', 'direct', 'chat', 'unread'],
      },
      {
        id: GHOST_MODE.typing,
        featureId: GHOST_MODE.id,
        type: 'toggle',
        default: true,
        label: 'Hide typing',
        description: 'Do not send the signal that shows others you are typing a message.',
        requires: GHOST_MODE.enabled,
        keywords: ['typing', 'indicator', 'messages', 'dm', 'chat'],
      },
      {
        id: GHOST_MODE.recentSearch,
        featureId: GHOST_MODE.id,
        type: 'toggle',
        default: false,
        label: 'Don’t save my searches',
        description: 'Do not add the profiles, tags and places you open from search to Instagram’s “Recent” list. Searching itself keeps working.',
        requires: GHOST_MODE.enabled,
        keywords: ['recent searches', 'search history', 'search', 'recent', 'history'],
      },
      toggle(GHOST_MODE.id, GHOST_MODE.exceptions, 'Let chosen people see me', 'People on the lists below still get your story views and read receipts. Edit the lists in the options of this feature.', true, GHOST_MODE.enabled, ['exceptions', 'allow list', 'whitelist', 'except', 'block list', 'per chat', 'per person']),
      toggle(GHOST_MODE.id, GHOST_MODE.chatButton, '“Mark as read” button in chats', 'A button in each chat that sends the read receipt you held back for it, when you choose.', true, GHOST_MODE.dmRead, ['mark as read', 'mark seen', 'manual', 'read receipt', 'button']),
      toggle(GHOST_MODE.id, GHOST_MODE.readOnReply, 'Mark a chat read when I reply', 'Send the held-back read receipt of a chat when you send a message in it.', false, GHOST_MODE.dmRead, ['reply', 'auto seen', 'mark read', 'typing', 'send']),
      toggle(GHOST_MODE.id, GHOST_MODE.localRead, 'Show chats I opened as read', 'In your inbox, chats you opened in this browser stop looking unread, while the other person still sees them unread.', true, GHOST_MODE.dmRead, ['unread', 'read locally', 'inbox', 'bold', 'mark seen locally']),
      toggle(GHOST_MODE.id, GHOST_MODE.dimWatched, 'Show stories I watched as seen', 'In the stories tray, accounts whose stories you watched in the last day are dimmed, as Instagram would show them seen. Only in this browser.', true, GHOST_MODE.storySeen, ['seen', 'watched', 'tray', 'ring', 'locally', 'grey']),
    ],
  },
  {
    id: GHOST_BUTTON.id,
    name: 'Ghost button on Instagram',
    category: 'privacy',
    summary:
      'Adds a compact Ghost mode button above More in Instagram’s sidebar. The ghost toggles Ghost mode and the arrow opens its options and per-tab counts.',
    feasibility: 'direct support',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Finds its place from Instagram’s navigation bar. On pages without one, such as a story opened from a link, it sits in the corner of the window.',
    masterSetting: GHOST_BUTTON.enabled,
    keywords: ['ghost', 'button', 'corner', 'shortcut', 'on page', 'in instagram', 'floating', 'quick'],
    settings: [
      {
        id: GHOST_BUTTON.enabled,
        featureId: GHOST_BUTTON.id,
        type: 'toggle',
        default: true,
        label: 'Ghost button on Instagram',
        description: 'Show the compact Ghost mode button above More, or in the lower-left corner when there is no sidebar.',
        keywords: ['ghost', 'button', 'corner', 'in page'],
      },
    ],
  },
  {
    id: INSTAGRAM_MENU.id,
    name: 'TheGram in Instagram’s menu',
    category: 'layout',
    summary: 'Adds “TheGram settings” to Instagram’s own More menu, below Settings, so every TheGram setting is reachable without the toolbar button.',
    feasibility: 'direct support',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote: 'Finds Instagram’s menu by its Settings link, which works in every language. Not yet verified on Instagram.',
    masterSetting: INSTAGRAM_MENU.enabled,
    keywords: ['menu', 'more', 'settings', 'dashboard', 'open', 'shortcut', 'in instagram'],
    settings: [
      toggle(INSTAGRAM_MENU.id, INSTAGRAM_MENU.enabled, 'TheGram in Instagram’s menu', 'Show “TheGram settings” in Instagram’s More menu.', true, undefined, ['menu', 'more']),
    ],
  },
  {
    id: DIRECT_LINKS.id,
    name: 'Direct outside links',
    category: 'downloads',
    summary:
      'Links to other websites go straight there instead of through Instagram’s redirect, which records each click, and lose tracking tags such as utm_source and fbclid. Note: Instagram’s redirect also warns about known harmful sites; with this on, that warning is skipped.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Works on links Instagram sends through l.instagram.com. Skips Instagram’s check for harmful sites, so keep your browser’s own protection on. Not yet verified on Instagram.',
    masterSetting: DIRECT_LINKS.enabled,
    keywords: ['link shim', 'redirect', 'outside links', 'external', 'tracking', 'utm', 'fbclid', 'bio link', 'privacy', 'l.instagram.com'],
    settings: [
      toggle(DIRECT_LINKS.id, DIRECT_LINKS.enabled, 'Direct outside links', 'Open links to other websites without Instagram’s redirect.', false, undefined, ['redirect', 'external']),
      toggle(DIRECT_LINKS.id, DIRECT_LINKS.stripTracking, 'Remove tracking tags', 'Also remove utm_ tags, fbclid and similar from the address.', true, DIRECT_LINKS.enabled, ['utm', 'fbclid', 'tracking']),
    ],
  },
  {
    id: START_PAGE.id,
    name: 'Start page',
    category: 'layout',
    summary:
      'Opens Instagram on the page you choose, such as your Following feed or Messages, instead of Home. Only when you open Instagram fresh: Instagram’s Home button, reloading and going back still show Home.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Applies when Instagram opens at its plain address. The Following and Favorites feeds use Instagram’s own feed addresses; the Following one was checked in Chrome on Instagram, Favorites and Firefox are not yet.',
    masterSetting: START_PAGE.enabled,
    keywords: ['launch', 'start', 'open', 'default page', 'home', 'landing', 'following', 'favorites', 'messages', 'inbox', 'tab'],
    settings: [
      toggle(START_PAGE.id, START_PAGE.enabled, 'Start page', 'Open Instagram on the page chosen below instead of Home.', false, undefined, ['launch', 'start page', 'default']),
      choice(
        START_PAGE.id,
        START_PAGE.page,
        'Open Instagram on',
        'The page shown when you open Instagram. Pages for your profile wait until TheGram knows which account is signed in.',
        1,
        [
          { value: 1, label: 'Following feed' },
          { value: 2, label: 'Favorites feed' },
          { value: 3, label: 'Messages' },
          { value: 4, label: 'Explore' },
          { value: 5, label: 'Reels' },
          { value: 6, label: 'Your profile' },
          { value: 7, label: 'Saved' },
        ],
        START_PAGE.enabled,
        ['following', 'favorites', 'messages', 'explore', 'reels', 'profile', 'saved', 'chronological'],
      ),
    ],
  },
  {
    id: WATCHLIST.id,
    name: 'Watchlist',
    category: 'profiles',
    summary:
      'Watch profiles you choose and see when their name, bio, links, pronouns, privacy or picture change. TheGram checks them gently while Instagram is open: when you visit one, and once a day, a few at a time.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Checks happen only while Instagram is open in this browser, so changes are found the next time you use Instagram, not the moment they happen. Only what you can already see on the profile is compared. Not yet verified on Instagram.',
    masterSetting: WATCHLIST.enabled,
    keywords: ['watch', 'watchlist', 'track', 'monitor', 'alert', 'notify', 'bio', 'name change', 'profile picture', 'changes'],
    settings: [
      toggle(WATCHLIST.id, WATCHLIST.enabled, 'Watchlist', 'Watch the profiles you choose for changes.', false, undefined, ['watch', 'track']),
      toggle(WATCHLIST.id, WATCHLIST.button, 'Watch button on profiles', 'An eye button beside the username to start or stop watching that profile.', true, WATCHLIST.enabled, ['button', 'eye', 'profile']),
      toggle(WATCHLIST.id, WATCHLIST.notice, 'Tell me about changes', 'A small notice in the corner of Instagram when a watched profile changed, until you have seen it.', true, WATCHLIST.enabled, ['notice', 'alert', 'notification']),
      toggle(WATCHLIST.id, WATCHLIST.daily, 'Check once a day', 'While Instagram is open, check watched profiles not checked for a day: up to 10 each time you open Instagram, half a minute apart. Off: profiles are checked only when you visit them.', true, WATCHLIST.enabled, ['daily', 'background', 'automatic', 'requests']),
    ],
  },
  {
    id: FONT.id,
    name: 'Instagram font',
    category: 'appearance',
    summary: 'Shows Instagram’s text in another font installed on this computer: the system font, a serif, a rounded font, a wide easy-to-read font, or a monospace one. Icons and pictures are unchanged.',
    feasibility: 'partial support',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote: 'Uses fonts already on this computer; importing font files is not offered. Where a font is missing, the browser picks the closest one. Not yet verified on Instagram.',
    masterSetting: FONT.enabled,
    keywords: ['font', 'typeface', 'serif', 'monospace', 'readable', 'dyslexia', 'text', 'typography', 'rounded'],
    settings: [
      toggle(FONT.id, FONT.enabled, 'Instagram font', 'Show Instagram’s text in the font chosen below.', false, undefined, ['font', 'typeface']),
      choice(
        FONT.id,
        FONT.family,
        'Font',
        'The font for posts, comments, messages and menus.',
        1,
        [
          { value: 1, label: 'System font' },
          { value: 2, label: 'Serif' },
          { value: 3, label: 'Rounded' },
          { value: 4, label: 'Wide and readable' },
          { value: 5, label: 'Monospace' },
        ],
        FONT.enabled,
        ['serif', 'mono', 'rounded', 'readable', 'system'],
      ),
    ],
  },
  {
    id: EXACT_DATES.id,
    name: 'Exact dates',
    category: 'appearance',
    summary:
      'Shows when posts, comments and messages were made as a date, such as “Dec 5, 2026”, instead of ages like “3d” or “2 weeks ago”. Ages under a day can stay as they are.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Works wherever Instagram marks a time with its date, in any language; Instagram’s own text is hidden, not changed. Dates use this browser’s language and time zone. Not yet verified on Instagram.',
    masterSetting: EXACT_DATES.enabled,
    keywords: ['date', 'time', 'timestamp', 'format', 'exact', 'full date', 'when', 'posted', 'age', 'relative'],
    settings: [
      toggle(EXACT_DATES.id, EXACT_DATES.enabled, 'Exact dates', 'Show dates instead of ages such as “3d”.', false, undefined, ['date', 'timestamp']),
      choice(
        EXACT_DATES.id,
        EXACT_DATES.format,
        'Date format',
        'How dates are written. The first two follow this browser’s language.',
        1,
        [
          { value: 1, label: 'Dec 5, 2026' },
          { value: 2, label: 'Dec 5, 2026, 2:05 PM' },
          { value: 3, label: '2026-12-05' },
          { value: 4, label: '2026-12-05 14:05' },
        ],
        EXACT_DATES.enabled,
        ['format', 'iso', 'time of day', 'hours'],
      ),
      toggle(EXACT_DATES.id, EXACT_DATES.keepRecent, 'Keep ages under a day', 'Leave “5m” or “3h” as they are, and show a date only for older items.', true, EXACT_DATES.enabled, ['recent', 'relative', 'hours']),
    ],
  },
  {
    id: CLEAN_FEED.id,
    name: 'Clean feed',
    category: 'feed',
    summary:
      'Quietly removes what Instagram inserts into your feed: sponsored posts, suggested posts and accounts, and Meta AI prompts. Hiding Threads links is an option that starts off. Turning it off brings everything back.',
    feasibility: 'partial support',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Recognizes these items by the labels Instagram prints on them, in English only so far. Checked in Chrome on Instagram; not yet in Firefox.',
    masterSetting: CLEAN_FEED.enabled,
    keywords: ['ads', 'ad block', 'sponsored', 'suggested', 'filter', 'hide', 'meta ai', 'threads', 'clean', 'declutter'],
    settings: [
      toggle(CLEAN_FEED.id, CLEAN_FEED.enabled, 'Clean feed', 'Remove the items chosen below from Instagram as they appear.', true, undefined, ['ads', 'hide', 'filter']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.sponsored, 'Hide sponsored posts', 'Posts Instagram labels “Sponsored”.', true, CLEAN_FEED.enabled, ['ads', 'ad block', 'sponsored', 'advert']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.suggestedPosts, 'Hide suggested posts', 'Posts from accounts you do not follow, labelled “Suggested for you”.', true, CLEAN_FEED.enabled, ['suggested', 'recommended', 'posts']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.suggestedAccounts, 'Hide suggested accounts', 'The “Suggested for you” lists of people to follow.', true, CLEAN_FEED.enabled, ['suggested', 'people', 'follow', 'accounts', 'users']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.suggestedReels, 'Hide suggested reels', 'Reels and rows of reels Instagram suggests in your feed, labelled “Suggested reels”.', true, CLEAN_FEED.enabled, ['suggested reels', 'reels', 'recommended']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.metaAi, 'Hide Meta AI', 'Meta AI buttons and prompts.', true, CLEAN_FEED.enabled, ['meta ai', 'ai', 'assistant']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.aiPosts, 'Hide posts marked as AI', 'Posts and reels that carry Instagram’s “AI info” label. Posts made with AI but not labelled are not recognized.', false, CLEAN_FEED.enabled, ['ai posts', 'ai info', 'made with ai', 'generated', 'artificial']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.lives, 'Hide live broadcasts', 'Live videos in the stories tray, marked “LIVE”.', false, CLEAN_FEED.enabled, ['live', 'lives', 'broadcast', 'stream']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.sensitive, 'Skip sensitive-content covers', 'Open the blur Instagram puts over posts it marks “Sensitive content”, as if you pressed “See post”. Off by default; Instagram’s own Sensitive content setting decides what is shown at all.', false, CLEAN_FEED.enabled, ['sensitive', 'blur', 'warning', 'cover', 'see post']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.endNote, 'Note at the end of the feed', 'When only hidden posts are left, say so at the end of your feed, with a button to show the suggested posts.', true, CLEAN_FEED.enabled, ['end', 'caught up', 'no more posts', 'feed stops', 'nothing new']),
      toggle(CLEAN_FEED.id, CLEAN_FEED.threads, 'Hide Threads links', 'Links and buttons that send you to Threads, including the Threads entry in Instagram’s sidebar. Off by default, because that entry is part of Instagram’s own navigation.', false, CLEAN_FEED.enabled, ['threads', 'promotion', 'button']),
    ],
  },
  {
    id: DISTRACTIONS.id,
    name: 'Fewer distractions',
    category: 'feed',
    summary:
      'Tones Instagram down: hides like and view counts, stops feed videos from playing by themselves, and can hide the stories tray and the Explore grid. Turning it off brings everything back.',
    feasibility: 'partial support',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Only changes what this browser shows: others still see your counts, and Instagram still counts views. Counts and stories are recognized by English labels so far. Comment counts in “View all comments” links stay. Hiding counts was checked in Chrome on Instagram; the other options and Firefox are not yet.',
    masterSetting: DISTRACTIONS.enabled,
    keywords: ['distraction', 'focus', 'calm', 'mindful', 'digital wellbeing', 'counts', 'likes', 'autoplay', 'stories', 'explore', 'hide'],
    settings: [
      toggle(DISTRACTIONS.id, DISTRACTIONS.enabled, 'Fewer distractions', 'Hide or stop the things chosen below.', false, undefined, ['focus', 'calm', 'distraction']),
      toggle(DISTRACTIONS.id, DISTRACTIONS.counts, 'Hide like and view counts', 'Numbers of likes, views, comments and shares beside posts and reels, and the “Liked by …” line.', true, DISTRACTIONS.enabled, ['likes', 'views', 'numbers', 'counts', 'metrics', 'liked by']),
      toggle(DISTRACTIONS.id, DISTRACTIONS.autoplay, 'Stop feed videos playing by themselves', 'Videos in your feed wait until you click them. Reels and stories still play.', true, DISTRACTIONS.enabled, ['autoplay', 'video', 'play', 'pause']),
      toggle(DISTRACTIONS.id, DISTRACTIONS.storiesTray, 'Hide the stories tray', 'The row of story circles at the top of Home. Stories stay reachable from profiles.', false, DISTRACTIONS.enabled, ['stories', 'tray', 'circles', 'home']),
      toggle(DISTRACTIONS.id, DISTRACTIONS.exploreGrid, 'Hide the Explore grid', 'Explore shows a short note instead, with a button to show the grid that one time. Search and hashtag pages stay.', false, DISTRACTIONS.enabled, ['explore', 'grid', 'discover', 'recommendations']),
      toggle(DISTRACTIONS.id, DISTRACTIONS.homeFeed, 'Hide the Home feed', 'Home shows a short note instead, with a button to show the feed that one time. Messages, search and profiles stay.', false, DISTRACTIONS.enabled, ['feed', 'home', 'timeline', 'scroll', 'hide feed']),
      toggle(DISTRACTIONS.id, DISTRACTIONS.highlights, 'Hide profile highlights', 'The row of story highlight circles on profiles.', false, DISTRACTIONS.enabled, ['highlights', 'profile', 'stories']),
      toggle(DISTRACTIONS.id, DISTRACTIONS.socialContext, 'Hide who you know', 'Lines such as “Followed by alex and 3 others” on profiles, or “alex liked this” on posts and reels, with the small pictures beside them.', false, DISTRACTIONS.enabled, ['social context', 'followed by', 'friends', 'mutual', 'liked this', 'avatars', 'facepile']),
    ],
  },
  {
    id: CONTENT_FILTERS.id,
    name: 'Hidden words and accounts',
    category: 'feed',
    summary:
      'Folds away posts and reels that mention words you choose, or come from accounts you choose, leaving a one-line note with a Show button. Lists are kept with each settings profile.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Matches the text Instagram shows in the post: the caption, the author and the comments loaded with it, not text inside photos or videos. Only this browser hides them; Instagram’s own Hidden words setting also affects comments on your posts. Not yet verified on Instagram.',
    masterSetting: CONTENT_FILTERS.enabled,
    keywords: ['hidden words', 'mute', 'block', 'filter', 'keywords', 'spoilers', 'accounts', 'blocklist', 'hide posts'],
    settings: [
      toggle(CONTENT_FILTERS.id, CONTENT_FILTERS.enabled, 'Hidden words and accounts', 'Fold away posts that match your lists. Edit the lists below.', true, undefined, ['hidden words', 'filter', 'mute']),
      toggle(CONTENT_FILTERS.id, CONTENT_FILTERS.words, 'Hide posts with these words', 'Whole words or phrases, in any language, ignoring capitals and #.', true, CONTENT_FILTERS.enabled, ['words', 'keywords', 'phrases', 'hashtags', 'spoilers']),
      toggle(CONTENT_FILTERS.id, CONTENT_FILTERS.accounts, 'Hide posts from these accounts', 'Posts and reels whose author is on your list, without unfollowing or blocking anyone.', true, CONTENT_FILTERS.enabled, ['accounts', 'users', 'mute', 'people']),
      toggle(CONTENT_FILTERS.id, CONTENT_FILTERS.inReels, 'Also in Reels', 'Cover matching reels in the Reels viewer, with a Show button.', true, CONTENT_FILTERS.enabled, ['reels']),
      choice(
        CONTENT_FILTERS.id,
        CONTENT_FILTERS.maxLikes,
        'Hide posts with more likes than',
        'Fold away very popular posts and reels, to see less of what is going viral. Posts whose likes are hidden are never folded.',
        0,
        [{ value: 0, label: 'No limit' }, ...[10_000, 100_000, 1_000_000].map((value) => ({ value, label: `${value.toLocaleString('en')} likes` }))],
        CONTENT_FILTERS.enabled,
        ['engagement', 'viral', 'popular', 'likes', 'threshold', 'trending'],
      ),
      choice(
        CONTENT_FILTERS.id,
        CONTENT_FILTERS.minLikes,
        'Hide posts with fewer likes than',
        'Fold away posts and reels with few likes. Posts whose likes are hidden are never folded.',
        0,
        [{ value: 0, label: 'No limit' }, ...[10, 100, 1_000].map((value) => ({ value, label: `${value.toLocaleString('en')} likes` }))],
        CONTENT_FILTERS.enabled,
        ['engagement', 'low', 'likes', 'threshold', 'minimum'],
      ),
      toggle(CONTENT_FILTERS.id, CONTENT_FILTERS.inStories, 'Also in stories', 'Hide hidden accounts’ circles in the stories tray, and cover their stories with Show and Skip buttons.', true, CONTENT_FILTERS.accounts, ['stories', 'tray', 'story']),
    ],
  },
  {
    id: SIMPLIFY.id,
    name: 'Simplify Instagram',
    category: 'layout',
    summary:
      'Removes parts of Instagram you do not use: the Reels, Explore or Create entries in the sidebar, the call buttons in chats, or everything but messages with Messages-only mode.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Only changes what this browser shows. Sidebar entries are found by their links, which work in every language; Create and the call buttons are recognized by English labels. Typing a hidden page’s address still opens it. Not yet verified on Instagram.',
    masterSetting: SIMPLIFY.enabled,
    keywords: ['hide', 'tabs', 'sidebar', 'navigation', 'reels', 'explore', 'create', 'calls', 'messages only', 'dm only', 'focus', 'minimal'],
    settings: [
      toggle(SIMPLIFY.id, SIMPLIFY.enabled, 'Simplify Instagram', 'Hide the parts of Instagram chosen below.', false, undefined, ['hide', 'simplify', 'minimal']),
      toggle(SIMPLIFY.id, SIMPLIFY.reelsTab, 'Hide Reels in the sidebar', 'Remove the Reels entry from Instagram’s navigation.', true, SIMPLIFY.enabled, ['reels', 'tab', 'sidebar']),
      toggle(SIMPLIFY.id, SIMPLIFY.exploreTab, 'Hide Explore in the sidebar', 'Remove the Explore entry from Instagram’s navigation.', false, SIMPLIFY.enabled, ['explore', 'tab', 'sidebar']),
      toggle(SIMPLIFY.id, SIMPLIFY.createTab, 'Hide Create in the sidebar', 'Remove the Create (new post) entry from Instagram’s navigation.', false, SIMPLIFY.enabled, ['create', 'new post', 'upload']),
      toggle(SIMPLIFY.id, SIMPLIFY.callButtons, 'Hide call buttons in chats', 'Remove the audio and video call buttons at the top of conversations, so you cannot start a call by accident.', false, SIMPLIFY.enabled, ['call', 'video call', 'audio call', 'phone', 'dm', 'chat']),
      choice(
        SIMPLIFY.id,
        SIMPLIFY.navOrder,
        'Sidebar order',
        'Move the entries you use most to the top of Instagram’s sidebar. The rest keep Instagram’s order.',
        0,
        NAV_ORDERS.map(({ value, label }) => ({ value, label })),
        SIMPLIFY.enabled,
        ['tab order', 'reorder', 'sidebar', 'navigation', 'order', 'tabs', 'custom tabs'],
      ),
      toggle(SIMPLIFY.id, SIMPLIFY.repostButton, 'Hide the Repost button', 'Remove the Repost button from posts and reels, so nothing is reposted by accident.', false, SIMPLIFY.enabled, ['repost', 'reshare', 'share']),
      toggle(SIMPLIFY.id, SIMPLIFY.saveButton, 'Hide the Save button', 'Remove the bookmark button from posts and reels. Saved posts stay in your profile’s Saved tab.', false, SIMPLIFY.enabled, ['save', 'bookmark', 'saved', 'action buttons', 'post buttons']),
      toggle(SIMPLIFY.id, SIMPLIFY.shareButton, 'Hide the Share button', 'Remove the paper-plane Share button from posts and reels. TheGram’s own Copy clean link stays.', false, SIMPLIFY.enabled, ['share', 'send', 'paper plane', 'action buttons', 'post buttons']),
      toggle(SIMPLIFY.id, SIMPLIFY.lockReels, 'Lock scrolling in Reels', 'In the Reels viewer, the mouse wheel and arrow keys no longer move to another reel, so you stay on the one you are watching. Instagram’s up and down buttons still work.', false, SIMPLIFY.enabled, ['scroll', 'lock', 'disable scrolling', 'reels', 'wheel', 'accidental']),
      toggle(SIMPLIFY.id, SIMPLIFY.messagesOnly, 'Messages-only mode', 'Keep only Messages, your profile and More in the sidebar. Home, Explore and Reels show a note with a button to your messages, or to show the page once.', false, SIMPLIFY.enabled, ['messages only', 'dm only', 'chat only', 'focus', 'inbox']),
      choice(
        SIMPLIFY.id,
        SIMPLIFY.messagesOnlySchedule,
        'When Messages-only mode applies',
        'Keep your feed out of the way only at certain times, in this computer’s time zone. Outside them, Instagram is as usual.',
        0,
        [
          { value: 0, label: 'Always' },
          { value: 1, label: 'Work hours (Mon–Fri, 9–17)' },
          { value: 2, label: 'School hours (Mon–Fri, 8–15)' },
          { value: 3, label: 'Evenings and nights (21–7)' },
          { value: 4, label: 'Weekends' },
        ],
        SIMPLIFY.messagesOnly,
        ['schedule', 'focus', 'work', 'school', 'hours', 'time', 'evening', 'weekend'],
      ),
    ],
  },
  {
    id: VIDEO_SPEED.id,
    name: 'Video speed',
    category: 'playback',
    summary:
      'Adds a small speed button to every video, reel and story, next to Instagram’s own controls. Click it to switch between 1×, 1.25×, 1.5×, 2× and 0.5×.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote: 'The speed applies to every video on the page at once. Checked in Chrome on Instagram; not yet in Firefox.',
    masterSetting: VIDEO_SPEED.enabled,
    keywords: ['playback', 'speed', 'faster', 'slower', 'reels', 'video', 'stories', '2x', 'rate'],
    settings: [
      toggle(VIDEO_SPEED.id, VIDEO_SPEED.enabled, 'Video speed', 'Show a speed button on videos, reels and stories.', true, undefined, ['speed', 'playback', '2x']),
      toggle(VIDEO_SPEED.id, VIDEO_SPEED.remember, 'Remember my speed', 'Keep the speed you chose for this Instagram account, across pages and visits.', true, VIDEO_SPEED.enabled, ['remember', 'keep', 'default speed']),
    ],
  },
  {
    id: VIDEO_CONTROLS.id,
    name: 'Video controls',
    category: 'playback',
    summary:
      'Adds a seek bar that stays at the bottom of every video, reel and story, a picture-in-picture button, and an option to start every video muted.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'The picture-in-picture button appears only where the browser lets pages open it (current Chrome and Firefox both do); otherwise use the browser’s own picture-in-picture control. Photo stories have no timeline, so they get no seek bar. Checked in Chrome on Instagram (Reels, feed); not yet in Firefox.',
    masterSetting: VIDEO_CONTROLS.enabled,
    keywords: ['seek', 'scrubber', 'progress', 'timeline', 'rewind', 'skip', 'mute', 'sound', 'picture in picture', 'pip', 'reels', 'stories', 'video'],
    settings: [
      toggle(VIDEO_CONTROLS.id, VIDEO_CONTROLS.enabled, 'Video controls', 'Add the video controls chosen below.', true, undefined, ['video', 'controls']),
      toggle(VIDEO_CONTROLS.id, VIDEO_CONTROLS.seekBar, 'Seek bar', 'A thin timeline along the bottom of each video. Drag or click it to jump, or focus it and use the arrow keys to skip 5 seconds.', true, VIDEO_CONTROLS.enabled, ['seek', 'scrubber', 'progress', 'timeline', 'rewind', 'skip', 'persistent']),
      toggle(VIDEO_CONTROLS.id, VIDEO_CONTROLS.pip, 'Picture-in-picture button', 'Pop a video out into a small floating window that stays on top while you browse.', true, VIDEO_CONTROLS.enabled, ['pip', 'picture in picture', 'floating', 'mini player']),
      toggle(VIDEO_CONTROLS.id, VIDEO_CONTROLS.reelDate, 'Show when a reel was posted', 'A small date at the top of each reel in the Reels viewer. Asks Instagram once per reel you watch.', false, VIDEO_CONTROLS.enabled, ['date', 'posted', 'when', 'age', 'reels']),
      toggle(VIDEO_CONTROLS.id, VIDEO_CONTROLS.reelMusic, 'Show the song on a reel', 'A small “♪ Song – Artist” label on each reel in the Reels viewer, taken from the credit Instagram gives the reel. Click it to copy the name. It does not listen to the audio, so a reel with no credit shows nothing. Asks Instagram once per reel you watch.', false, VIDEO_CONTROLS.enabled, ['music', 'song', 'recognize', 'shazam', 'identify', 'audio', 'track', 'artist', 'reels']),
      toggle(VIDEO_CONTROLS.id, VIDEO_CONTROLS.keys, 'Keyboard shortcuts', 'Control the video, reel or story you are watching from the keyboard: K pauses or plays, M mutes, J and L skip 5 seconds back or forward. Typing in a message or comment is never affected.', true, VIDEO_CONTROLS.enabled, ['keyboard', 'shortcuts', 'keys', 'pause', 'play', 'mute', 'hotkeys']),
      toggle(VIDEO_CONTROLS.id, VIDEO_CONTROLS.alwaysMute,'Start every video muted', 'Each new video, reel and story starts without sound, even after you unmuted the previous one. Instagram’s mute button still unmutes the one you are watching.', false, VIDEO_CONTROLS.enabled, ['mute', 'sound', 'silent', 'audio', 'unmute', 'auto unmute']),
    ],
  },
  {
    id: REEL_AUTOSCROLL.id,
    name: 'Reels auto-scroll',
    category: 'playback',
    summary: 'In the Reels viewer, moves on to the next reel by itself when the current one has played, optionally skipping sponsored reels.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Works in Instagram’s Reels viewer only, and only while the tab is visible. Scrolling or pausing yourself always wins: a paused reel never moves on. Sponsored reels are recognized by the English “Sponsored” label. Moving on was checked in Chrome on Instagram; skipping sponsored reels and Firefox are not yet.',
    masterSetting: REEL_AUTOSCROLL.enabled,
    keywords: ['auto scroll', 'autoplay next', 'next reel', 'hands free', 'reels', 'continuous'],
    settings: [
      toggle(REEL_AUTOSCROLL.id, REEL_AUTOSCROLL.enabled, 'Reels auto-scroll', 'Go to the next reel when the current one has played.', false, undefined, ['auto scroll', 'next']),
      choice(REEL_AUTOSCROLL.id, REEL_AUTOSCROLL.plays, 'Move on after', 'How many times a reel plays before the next one starts.', 1, [1, 2, 3].map((value) => ({ value, label: value === 1 ? '1 play' : `${value} plays` })), REEL_AUTOSCROLL.enabled, ['loops', 'plays', 'repeat']),
      toggle(REEL_AUTOSCROLL.id, REEL_AUTOSCROLL.skipSponsored, 'Skip sponsored reels', 'Jump over reels labelled “Sponsored”.', true, REEL_AUTOSCROLL.enabled, ['ads', 'sponsored', 'skip']),
    ],
  },
  {
    id: REEL_LIMITS.id,
    name: 'Reel limits',
    category: 'playback',
    summary:
      'Sets a daily allowance for Reels, by time or by number of reels, with a different allowance at weekends if you like. When it is used up, Reels pauses and shows a note; strict mode removes the “5 more minutes” button.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Counts time on Instagram’s Reels pages while the tab is visible, in this browser only, for the signed-in account. Reels opened inside the feed or in messages are not counted. Turning the feature off or pausing TheGram ends a limit at once, so it supports your intentions rather than enforcing them. Not yet verified on Instagram.',
    masterSetting: REEL_LIMITS.enabled,
    keywords: ['limit', 'time limit', 'screen time', 'reels', 'doomscroll', 'focus', 'wellbeing', 'daily', 'weekend', 'strict', 'usage'],
    settings: [
      toggle(REEL_LIMITS.id, REEL_LIMITS.enabled, 'Reel limits', 'Limit how much Reels you watch each day.', false, undefined, ['limit', 'reels', 'screen time']),
      choice(REEL_LIMITS.id, REEL_LIMITS.weekdayMinutes, 'Daily time on weekdays', 'Time on Reels pages allowed Monday to Friday.', 30, minutes([0, 5, 10, 15, 20, 30, 45, 60, 90, 120]), REEL_LIMITS.enabled, ['minutes', 'time', 'daily']),
      choice(REEL_LIMITS.id, REEL_LIMITS.weekendMinutes, 'Daily time at weekends', 'Time allowed on Saturday and Sunday.', -1, [{ value: -1, label: 'Same as weekdays' }, ...minutes([0, 5, 10, 15, 20, 30, 45, 60, 90, 120, 180])], REEL_LIMITS.enabled, ['weekend', 'saturday', 'sunday', 'weekday', 'schedule']),
      choice(REEL_LIMITS.id, REEL_LIMITS.reels, 'Reels per day', 'How many different reels you can open each day.', 0, [0, 10, 20, 30, 50, 100, 200].map((value) => ({ value, label: value === 0 ? 'No limit' : `${value} reels` })), REEL_LIMITS.enabled, ['count', 'number', 'reels']),
      toggle(REEL_LIMITS.id, REEL_LIMITS.strict, 'Strict mode', 'No “5 more minutes” button when the limit is reached.', false, REEL_LIMITS.enabled, ['strict', 'no snooze', 'hard limit']),
      toggle(REEL_LIMITS.id, REEL_LIMITS.timer, 'Show time left on Reels', 'A small counter at the top of Reels pages with the time or reels left today.', true, REEL_LIMITS.enabled, ['timer', 'countdown', 'remaining']),
    ],
  },
  {
    id: PHOTO_VIEWER.id,
    name: 'Full-size photos',
    category: 'downloads',
    summary:
      'Adds a button beside posts that opens the photo you are looking at in full size, with zoom. In a carousel it opens the slide on screen. Nothing is downloaded or requested: it uses the largest version Instagram already sent to the page.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Opens the largest size Instagram offers this browser, usually 1080 pixels wide. Videos are not opened. Not yet verified on Instagram.',
    masterSetting: PHOTO_VIEWER.enabled,
    keywords: ['zoom', 'full size', 'fullscreen', 'viewer', 'enlarge', 'photo', 'image', 'expand', 'lightbox', 'hd'],
    settings: [
      toggle(PHOTO_VIEWER.id, PHOTO_VIEWER.enabled, 'Full-size photos', 'Show a button beside posts that opens the photo in full size with zoom.', false, undefined, ['zoom', 'viewer', 'full size']),
    ],
  },
  {
    id: DOWNLOADS.id,
    name: 'Downloads',
    category: 'downloads',
    summary:
      'Adds a menu beside posts and reels. Download to your browser’s downloads folder or save to your account’s Gallery. Carousels save each available item.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Saves media your account can access. Gallery saves require a detected account and access to Instagram’s media servers. TheGram pauses media lookups when Instagram asks it to slow down. Download, cancel and recovery were checked in Chrome on Instagram; not yet in Firefox.',
    masterSetting: DOWNLOADS.enabled,
    keywords: ['download', 'save', 'export', 'photo', 'video', 'reel', 'carousel', 'original quality', 'hd', 'file'],
    settings: [
      toggle(DOWNLOADS.id, DOWNLOADS.enabled, 'Downloads', 'Show a download button beside posts and reels.', true, undefined, ['download', 'save']),
      toggle(DOWNLOADS.id, DOWNLOADS.inPosts, 'Show beside feed posts', 'Place the button in the action row of posts in your feed and on post pages.', true, DOWNLOADS.enabled, ['feed', 'post', 'button']),
      toggle(DOWNLOADS.id, DOWNLOADS.inReels, 'Show beside reels', 'Place the button in the action column of reels in the Reels viewer.', true, DOWNLOADS.enabled, ['reels', 'video', 'button']),
      toggle(DOWNLOADS.id, DOWNLOADS.audio, 'Audio button on reels', 'A second button beside reels that saves only the sound, as an .m4a file, when Instagram provides a separate audio track.', false, DOWNLOADS.enabled, ['audio', 'sound', 'music', 'mp3', 'm4a', 'extract']),
      toggle(DOWNLOADS.id, DOWNLOADS.voice, 'Voice messages', 'A download button beside voice messages in your chats, when Instagram plays them from a regular file.', true, DOWNLOADS.enabled, ['voice', 'voice note', 'voice message', 'audio', 'dm', 'chat']),
      choice(DOWNLOADS.id, DOWNLOADS.naming, 'File names', 'How saved files are named: someone_C1a2B3, 2026-12-08_someone_C1a2B3, a folder per account (someone/2026-12-08_C1a2B3), or just C1a2B3. Carousel items get _1, _2 and so on.', 2, [
        { value: 0, label: 'account_code' },
        { value: 1, label: 'date_account_code' },
        { value: 2, label: 'Folder per account' },
        { value: 3, label: 'Post code only' },
      ], DOWNLOADS.enabled, ['filename', 'name', 'naming', 'prefix', 'date', 'folder per account']),
      toggle(DOWNLOADS.id, DOWNLOADS.folder, 'Save into an TheGram folder', 'Put files in an “TheGram” folder inside your downloads folder, named after the account and post (for example someone_C1a2B3_1.jpg).', true, DOWNLOADS.enabled, ['folder', 'filename', 'location']),
      toggle(DOWNLOADS.id, DOWNLOADS.history, 'Remember what I downloaded', 'Keep a list of saved posts for this Instagram account only, so the button shows which posts you already have. Stored in this browser, never sent anywhere.', true, DOWNLOADS.enabled, ['history', 'duplicate', 'already downloaded']),
    ],
  },
  {
    id: STORY_TOOLS.id,
    name: 'Story tools',
    category: 'stories',
    summary:
      'While you watch a story, a button in the bottom-right corner copies a clean link to that story or downloads it in full size.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Stories are found by their address. In highlights the address does not name the item, so the photo or video shown is saved as it is, and a video that Instagram streams in pieces cannot be saved there. Ghost mode decides whether opening a story tells its owner; downloading does not. Not yet verified on Instagram.',
    masterSetting: STORY_TOOLS.enabled,
    keywords: ['story', 'stories', 'highlights', 'download', 'save', 'copy link', 'share'],
    settings: [
      toggle(STORY_TOOLS.id, STORY_TOOLS.enabled, 'Story tools', 'Show a story tools button while watching stories.', true, undefined, ['story', 'stories']),
      toggle(STORY_TOOLS.id, STORY_TOOLS.copyLink, 'Copy story link', 'Copy https://www.instagram.com/stories/<name>/<id>/ without tracking.', true, STORY_TOOLS.enabled, ['link', 'copy', 'share', 'url']),
      toggle(STORY_TOOLS.id, STORY_TOOLS.download, 'Download story', 'Save the story you are watching, photo or video, in full size.', true, STORY_TOOLS.enabled, ['download', 'save']),
      toggle(STORY_TOOLS.id, STORY_TOOLS.holdAtEnd, 'Don’t move on by itself', 'Pause video stories just before they end, so the next story waits until you move on. Photo stories still advance on Instagram’s timer.', false, STORY_TOOLS.enabled, ['auto advance', 'auto play', 'next story', 'pause', 'hold']),
      toggle(STORY_TOOLS.id, STORY_TOOLS.archiveOwn, 'Keep my stories in the Gallery', 'When you look at one of your own stories in this browser, save it once to your Gallery’s “my-stories” collection, so it stays after the 24 hours. Needs Downloads on.', false, STORY_TOOLS.enabled, ['archive', 'my stories', 'own stories', 'keep', 'save', 'backup', 'gallery']),
      toggle(STORY_TOOLS.id, STORY_TOOLS.advance, 'Move on after a like or reply', 'After you like a story or send a reply to it, go to the next story by itself.', false, STORY_TOOLS.enabled, ['auto advance', 'next story', 'after like', 'after reply', 'skip']),
      toggle(STORY_TOOLS.id, STORY_TOOLS.mentions, 'List mentions', 'Show the accounts mentioned in the story in the menu, to open their profiles. Asks Instagram once per story when the menu opens.', true, STORY_TOOLS.enabled, ['mentions', 'tagged', 'stickers', '@']),
    ],
  },
  {
    id: CHAT_BACKGROUNDS.id,
    name: 'Chat backgrounds',
    category: 'messages',
    summary: 'Gives your chats a background of your choice: pure black or a quiet dark gradient, for all chats or one chat at a time from a button beside the message box.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Only this browser sees the background; the other person sees Instagram’s chat theme. Per-chat choices are kept for the signed-in account. Images and videos as backgrounds are not offered yet. Not yet verified on Instagram.',
    masterSetting: CHAT_BACKGROUNDS.enabled,
    keywords: ['chat background', 'wallpaper', 'theme', 'dm', 'messages', 'black', 'gradient', 'oled'],
    settings: [
      toggle(CHAT_BACKGROUNDS.id, CHAT_BACKGROUNDS.enabled, 'Chat backgrounds', 'Show chat backgrounds and the background button in chats.', false, undefined, ['background', 'wallpaper']),
      choice(CHAT_BACKGROUNDS.id, CHAT_BACKGROUNDS.default, 'Background for every chat', 'Used in chats without their own choice.', 1, CHAT_BACKGROUND_PRESETS.map(({ value, label }) => ({ value, label })), CHAT_BACKGROUNDS.enabled, ['default', 'all chats']),
    ],
  },
  {
    id: CHAT_TOOLS.id,
    name: 'Chat tools',
    category: 'messages',
    summary:
      'Hide chosen chats from your inbox and the Share list, pin people to the top of the Share list, fold reels people send you, and hide the Notes row.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Hiding is only in this browser: the chats stay in your account, and Instagram’s app and other browsers show them. It is not a privacy guarantee; use App lock to keep the hidden list out of reach. Pinning needs the person in Instagram’s Share list. Hidden chats and pinning were checked in Chrome on Instagram; Firefox is not yet.',
    masterSetting: CHAT_TOOLS.enabled,
    keywords: ['hidden chats', 'hide chat', 'archive', 'secret', 'inbox', 'share sheet', 'pin', 'pinned', 'recipients', 'notes', 'reels in chats', 'dm'],
    settings: [
      toggle(CHAT_TOOLS.id, CHAT_TOOLS.enabled, 'Chat tools', 'Use the chat tools chosen below.', true, undefined, ['chat', 'messages']),
      toggle(CHAT_TOOLS.id, CHAT_TOOLS.hiddenChats, 'Hidden chats', 'A “Hide this chat” button in each chat. Hidden chats leave your inbox and the Share list in this browser until you show them again.', true, CHAT_TOOLS.enabled, ['hidden chats', 'hide', 'private', 'secret', 'archive']),
      toggle(CHAT_TOOLS.id, CHAT_TOOLS.pinned, 'Pinned people in the Share list', 'The people on your pinned list come first when you share a post. Edit the list in these options.', true, CHAT_TOOLS.enabled, ['pin', 'pinned', 'share', 'recipients', 'favorites', 'send']),
      toggle(CHAT_TOOLS.id, CHAT_TOOLS.foldReels, 'Fold reels sent to me', 'Reels shared in a chat show as a one-line note with a Show button, so a chat full of reels stays readable.', false, CHAT_TOOLS.enabled, ['reels', 'shared reels', 'fold', 'hide', 'chat']),
      toggle(CHAT_TOOLS.id, CHAT_TOOLS.hideNotes, 'Hide the Notes row', 'The row of Notes at the top of your inbox.', false, CHAT_TOOLS.enabled, ['notes', 'tray', 'inbox', 'thoughts']),
    ],
  },
  {
    id: DM_TEMPLATES.id,
    name: 'Message templates',
    category: 'messages',
    summary:
      'Saved replies for direct messages. A button beside the message box (or Alt+T) inserts one; you can also save what you typed as a new template. Nothing is sent until you press Send.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Templates are stored in this browser with your settings profile and included in backups. Inserting uses the browser’s own text input, so Instagram sees it as typing. Not yet verified on Instagram.',
    masterSetting: DM_TEMPLATES.enabled,
    keywords: ['templates', 'saved replies', 'quick replies', 'canned responses', 'dm', 'messages', 'chat', 'snippets'],
    settings: [
      toggle(DM_TEMPLATES.id, DM_TEMPLATES.enabled, 'Message templates', 'Show the templates button beside the message box in chats.', true, undefined, ['templates', 'quick replies']),
    ],
  },
  {
    id: PROFILE_TOOLS.id,
    name: 'Profile tools',
    category: 'profiles',
    summary:
      'On profile pages: a menu beside the username to copy the username, link, name or bio and to download the full-size profile picture, plus exact follower and post counts instead of “12.5K”.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'The name, bio and picture come from Instagram when you open the menu, one request per profile. Exact counts use the number Instagram puts in the count’s tooltip, so a count without one stays abbreviated. Visit history stays in this browser, for the signed-in account only. Not yet verified on Instagram.',
    masterSetting: PROFILE_TOOLS.enabled,
    keywords: ['profile', 'copy', 'username', 'bio', 'name', 'followers', 'counts', 'exact', 'profile picture', 'avatar', 'history', 'visited'],
    settings: [
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.enabled, 'Profile tools', 'Add the profile tools chosen below.', true, undefined, ['profile']),
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.menu, 'Profile menu', 'A button beside the username that copies the username, profile link, name, bio or all of them, and downloads the full-size profile picture.', true, PROFILE_TOOLS.enabled, ['copy', 'username', 'bio', 'name', 'profile picture', 'avatar', 'download', 'hd']),
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.bulk, 'Bulk downloads in the menu', 'Add “Download highlight covers” and “Download the last 12 / 50 / all posts” to the profile menu. Posts are read slowly, page by page, and only when you choose.', true, PROFILE_TOOLS.menu, ['download all', 'save all', 'bulk', 'highlights', 'covers', 'archive']),
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.fullCounts, 'Exact counts', 'Show “12,534 followers” instead of “12.5K followers” on profile pages.', true, PROFILE_TOOLS.enabled, ['followers', 'following', 'posts', 'counts', 'numbers', 'exact', 'full']),
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.gridStats, 'Numbers on the post grid', 'Likes (or plays for reels), comments and the date on each post in a profile’s grid. Read slowly, 12 posts at a time, as you scroll. Counts an owner has hidden stay hidden.', false, PROFILE_TOOLS.enabled, ['grid', 'stats', 'likes', 'views', 'plays', 'date', 'overlay', 'analytics']),
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.followsYou, 'Show “Follows you”', 'A small “Follows you” label beside the username of accounts that follow you. Asks Instagram once per profile you open.', false, PROFILE_TOOLS.enabled, ['follows you', 'follow back', 'mutual', 'indicator']),
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.notes, 'My notes on profiles', 'Show your private note beside the username, and “Add a private note” in the profile menu. Notes are written in the dashboard, never on Instagram’s page.', true, PROFILE_TOOLS.enabled, ['notes', 'note', 'remember', 'private', 'memo']),
      toggle(PROFILE_TOOLS.id, PROFILE_TOOLS.visitHistory, 'Remember profiles I visit', 'Keep a private list of the profiles you open, with when and how often, for this Instagram account only. See and clear it in the dashboard.', false, PROFILE_TOOLS.enabled, ['history', 'visited', 'recent', 'profiles']),
    ],
  },
  {
    id: LIST_FILTER.id,
    name: 'Find in lists',
    category: 'profiles',
    summary:
      'Adds a search box to Instagram’s lists of accounts, such as followers, following, likes and your story’s viewers, to find someone among the people loaded so far.',
    feasibility: 'partial support',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Searches the people Instagram has loaded into the list; scroll the list to load more. Sorting and pinning viewers are not offered. Not yet verified on Instagram.',
    masterSetting: LIST_FILTER.enabled,
    keywords: ['followers', 'following', 'search', 'filter', 'find', 'viewers', 'likes', 'story viewers', 'list', 'sort'],
    settings: [
      toggle(LIST_FILTER.id, LIST_FILTER.enabled, 'Find in lists', 'Show a search box above lists of accounts.', true, undefined, ['search', 'filter', 'followers']),
    ],
  },
  {
    id: FOLLOW_REQUESTS.id,
    name: 'Follow requests log',
    category: 'profiles',
    summary:
      'Keeps a private list of the follow requests you send to private accounts, and tells you on their profile when a request is no longer pending, so you know it may have been declined.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Only requests sent from this browser are logged. Instagram does not say whether a request was declined or withdrawn, so the note says “no longer pending”. Not yet verified on Instagram.',
    masterSetting: FOLLOW_REQUESTS.enabled,
    keywords: ['follow requests', 'requested', 'declined', 'private account', 'log', 'history', 'pending', 'rejected'],
    settings: [
      toggle(FOLLOW_REQUESTS.id, FOLLOW_REQUESTS.enabled, 'Follow requests log', 'Remember the follow requests you send, for this Instagram account only. See them in the dashboard.', false, undefined, ['log', 'requests']),
      toggle(FOLLOW_REQUESTS.id, FOLLOW_REQUESTS.warning, 'Tell me when a request ended', 'A note on the profile of someone whose request is no longer pending.', true, FOLLOW_REQUESTS.enabled, ['declined', 'warning', 'note', 'rejected']),
    ],
  },
  {
    id: NOTIFICATION_HISTORY.id,
    name: 'Notification history',
    category: 'profiles',
    summary:
      'Keeps the notifications you see in Instagram’s Notifications panel, such as likes, comments and new followers, in a list you can search in the dashboard, long after Instagram drops them.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'live-verified', firefox: 'fixture-tested' },
    compatibilityNote:
      'Only notifications shown while the panel is open in this browser are kept, for the signed-in account, up to 500. Nothing is requested from Instagram. Checked in Chrome on Instagram; not yet in Firefox.',
    masterSetting: NOTIFICATION_HISTORY.enabled,
    keywords: ['notifications', 'activity', 'history', 'log', 'likes', 'comments', 'followers', 'search', 'archive'],
    settings: [
      toggle(NOTIFICATION_HISTORY.id, NOTIFICATION_HISTORY.enabled, 'Notification history', 'Keep the notifications you see, for this Instagram account only. Search them in the dashboard under Your history.', false, undefined, ['notifications', 'history']),
    ],
  },
  {
    id: FOLLOWER_ANALYSIS.id,
    name: 'Follower analysis',
    category: 'profiles',
    summary:
      'On your own profile, a button opens a follower analysis: who does not follow you back, who you do not follow back, and who followed or unfollowed you since your last scan.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Reads only your own lists, only when you press Scan, about one page of 50 every 3 seconds, and stops after repeated “slow down” answers. Accounts with more than 10,000 followers or following are not supported. It never follows or unfollows anyone. Results stay in this browser for this account. Not yet verified on Instagram.',
    masterSetting: FOLLOWER_ANALYSIS.enabled,
    keywords: ['followers', 'following', 'unfollowers', 'not following back', 'non followers', 'fans', 'analysis', 'analyzer', 'snapshot', 'growth', 'lost followers'],
    settings: [
      toggle(FOLLOWER_ANALYSIS.id, FOLLOWER_ANALYSIS.enabled, 'Follower analysis', 'Show the Follower analysis button on your own profile. Nothing is read until you press Scan.', true, undefined, ['followers', 'unfollowers']),
    ],
  },
  {
    id: CONFIRM_ACTIONS.id,
    name: 'Confirm actions',
    category: 'privacy',
    summary:
      'Asks before an accidental tap likes, follows, unfollows, comments, reposts, starts a call or accepts a follow request. The question appears right beside the button you pressed.',
    feasibility: 'browser equivalent',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Recognizes Instagram’s buttons by their English labels, so other interface languages are not covered yet. Not yet verified on Instagram.',
    masterSetting: CONFIRM_ACTIONS.enabled,
    keywords: ['confirm', 'accidental', 'mistake', 'safeguard', 'ask', 'double tap', 'like', 'follow', 'unfollow'],
    settings: [
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.enabled, 'Confirm actions', 'Ask before the actions chosen below.', false, undefined, ['confirm', 'accidental']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.likes, 'Confirm likes', 'Posts and reels, including a double click on a photo.', true, CONFIRM_ACTIONS.enabled, ['like', 'heart', 'double tap', 'reels']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.storyLikes, 'Confirm story likes', 'The heart in the story viewer.', true, CONFIRM_ACTIONS.enabled, ['story', 'like', 'heart']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.follows, 'Confirm follows', 'Follow and Follow Back buttons.', true, CONFIRM_ACTIONS.enabled, ['follow']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.unfollows, 'Confirm unfollows', 'The Unfollow button.', true, CONFIRM_ACTIONS.enabled, ['unfollow']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.comments, 'Confirm comments', 'Posting a comment, by button or Enter.', false, CONFIRM_ACTIONS.enabled, ['comment', 'post', 'reply']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.reposts, 'Confirm reposts', 'The Repost button on posts and reels.', true, CONFIRM_ACTIONS.enabled, ['repost', 'share', 'reshare']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.calls, 'Confirm calls', 'The audio and video call buttons in chats.', true, CONFIRM_ACTIONS.enabled, ['call', 'video call', 'audio call', 'phone']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.requests, 'Confirm accepting follow requests', 'The Confirm button beside a follow request.', false, CONFIRM_ACTIONS.enabled, ['follow request', 'accept', 'approve', 'private account']),
      toggle(CONFIRM_ACTIONS.id, CONFIRM_ACTIONS.voice, 'Confirm voice messages', 'The microphone button in chats, before it starts recording a voice message.', false, CONFIRM_ACTIONS.enabled, ['voice', 'voice message', 'microphone', 'record', 'audio']),
    ],
  },
  {
    id: ACCENT.id,
    name: 'Accent color',
    category: 'appearance',
    summary: 'Gives Instagram’s blue buttons and links a color of your choice, and can tint the sidebar icons with it.',
    feasibility: 'partial support',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Changes the colors Instagram names for buttons and links; colors drawn into pictures, such as the story ring, stay. Tab bar opacity and keyboard colors are not offered. Not yet verified on Instagram.',
    masterSetting: ACCENT.enabled,
    keywords: ['accent', 'color', 'colour', 'theme', 'tint', 'buttons', 'links', 'icons', 'custom colors', 'personalize'],
    settings: [
      toggle(ACCENT.id, ACCENT.enabled, 'Accent color', 'Use the color chosen below for Instagram’s buttons and links.', false, undefined, ['accent', 'color']),
      choice(ACCENT.id, ACCENT.color, 'Color', 'The color for buttons, links and badges.', 1, ACCENT_COLORS.map(({ value, label }) => ({ value, label })), ACCENT.enabled, ['violet', 'pink', 'green', 'orange', 'yellow', 'red', 'white']),
      toggle(ACCENT.id, ACCENT.icons, 'Tint the sidebar icons', 'Draw the icons in Instagram’s sidebar in the accent color.', false, ACCENT.enabled, ['icons', 'sidebar', 'tab icons', 'custom icons']),
    ],
  },
  {
    id: OLED_THEME.id,
    name: 'OLED dark',
    category: 'appearance',
    summary:
      'Always on: while Instagram is in dark mode, its dark grey backgrounds, menus and dialogs turn pure black. TheGram’s own popup and dashboard are pure black too.',
    feasibility: 'partial support',
    verification: { chrome: 'fixture-tested', firefox: 'fixture-tested' },
    compatibilityNote:
      'Works on top of Instagram’s own dark mode, so turn that on in Instagram’s More menu (Switch appearance). It has no switch: pausing TheGram is the only way to turn it off. TheGram cannot force dark mode or change your device keyboard.',
    masterSetting: OLED_THEME.enabled,
    alwaysOn: true,
    keywords: ['amoled', 'black', 'dark mode', 'night', 'theme', 'appearance', 'battery', 'colors', 'oled'],
    settings: [],
  },
];

export const ALL_SETTINGS: readonly SettingDefinition[] = FEATURES.flatMap((f) => f.settings);

export const SETTINGS_BY_ID: ReadonlyMap<string, SettingDefinition> = new Map(
  ALL_SETTINGS.map((s) => [s.id, s]),
);

export const FEATURES_BY_ID: ReadonlyMap<string, FeatureMeta> = new Map(
  FEATURES.map((f) => [f.id, f]),
);
