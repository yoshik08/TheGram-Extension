import { beforeEach, describe, expect, it, vi } from 'vitest';
import { browser } from 'wxt/browser';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { blockingDependency, isSettingActive, resolveValues } from '../src/core/settings/resolve';
import {
  accountDataKey,
  createProfile,
  DEFAULT_PROFILE_ID,
  deleteProfile,
  forgetAccount,
  linkAccount,
  loadDirectory,
  loadSnapshot,
  loadState,
  recordAccountSeen,
  renameProfile,
  setKillSwitch,
  setSetting,
  watchState,
} from '../src/core/settings/store';
import { ACCENT, ALL_SETTINGS, CHAT_TOOLS, FOLLOW_REQUESTS, LIST_FILTER, NOTIFICATION_HISTORY, CLEAN_FEED, CONFIRM_ACTIONS, COPY_CLEAN_LINK, DISTRACTIONS, GHOST_BUTTON, GHOST_MODE, SETTINGS_BY_ID, VIDEO_SPEED, VIDEO_CONTROLS, DOWNLOADS, PROFILE_TOOLS, SIMPLIFY, REEL_LIMITS, STORY_TOOLS, CONTENT_FILTERS, DM_TEMPLATES, INSTAGRAM_MENU, START_PAGE, DIRECT_LINKS, EXACT_DATES, FONT, WATCHLIST, PHOTO_VIEWER, FOLLOWER_ANALYSIS, REEL_AUTOSCROLL, CHAT_BACKGROUNDS } from '../src/features/catalog';

beforeEach(() => {
  fakeBrowser.reset();
});

describe('settings store', () => {
  it('starts with defaults, the default profile and the kill switch off', async () => {
    const state = await loadState();
    expect(state.killSwitch).toBe(false);
    expect(state.profileId).toBe(DEFAULT_PROFILE_ID);
    expect(state.account).toBeNull();
    expect(state.values).toEqual({
      [COPY_CLEAN_LINK.enabled]: true,
      [COPY_CLEAN_LINK.inPosts]: true,
      [COPY_CLEAN_LINK.inReels]: true,
      // Direct outside links skip Instagram's harmful-site check, so it is opt-in.
      [DIRECT_LINKS.enabled]: false,
      [DIRECT_LINKS.stripTracking]: true,
      // Ghost mode is opt-in; once on, it hides every signal it knows unless an option is turned off.
      [GHOST_MODE.enabled]: false,
      [GHOST_MODE.storySeen]: true,
      [GHOST_MODE.dmRead]: true,
      [GHOST_MODE.typing]: true,
      // Not saving recent searches is a separate choice, off by default.
      [GHOST_MODE.recentSearch]: false,
      // Additions 2026-12-09: exceptions apply once lists have names; Mark as read and local marks are on, read-on-reply is opt-in.
      [GHOST_MODE.exceptions]: true,
      [GHOST_MODE.chatButton]: true,
      [GHOST_MODE.readOnReply]: false,
      [GHOST_MODE.localRead]: true,
      [GHOST_MODE.dimWatched]: true,
      // The in-page ghost button is on by default, so ghost mode is one click away.
      [GHOST_BUTTON.enabled]: true,
      [INSTAGRAM_MENU.enabled]: true,
      // Start page and Exact dates are opt-in: they change what Instagram shows first and how it reads.
      [START_PAGE.enabled]: false,
      [START_PAGE.page]: 1,
      [EXACT_DATES.enabled]: false,
      [EXACT_DATES.format]: 1,
      [EXACT_DATES.keepRecent]: true,
      [FONT.enabled]: false,
      [FONT.family]: 1,
      // Watchlist is opt-in, because it makes requests; once on, the button, the notice and the daily round are on.
      [WATCHLIST.enabled]: false,
      [WATCHLIST.button]: true,
      [WATCHLIST.notice]: true,
      [WATCHLIST.daily]: true,
      // Full-size photos adds a button to every post, so it is opt-in.
      [PHOTO_VIEWER.enabled]: false,
      // Clean feed and video speed work out of the box; confirmations are opt-in, as upstream.
      [CLEAN_FEED.enabled]: true,
      [CLEAN_FEED.sponsored]: true,
      [CLEAN_FEED.suggestedPosts]: true,
      [CLEAN_FEED.suggestedAccounts]: true,
      [CLEAN_FEED.metaAi]: true,
      [CLEAN_FEED.threads]: false,
      [CLEAN_FEED.sensitive]: false,
      [CLEAN_FEED.lives]: false,
      [CLEAN_FEED.suggestedReels]: true,
      [CLEAN_FEED.aiPosts]: false,
      [CLEAN_FEED.endNote]: true,
      // Fewer distractions is opt-in; once on, counts and autoplay go, the tray and Explore only if chosen.
      [DISTRACTIONS.enabled]: false,
      [DISTRACTIONS.counts]: true,
      [DISTRACTIONS.autoplay]: true,
      [DISTRACTIONS.storiesTray]: false,
      [DISTRACTIONS.exploreGrid]: false,
      [DISTRACTIONS.homeFeed]: false,
      [DISTRACTIONS.highlights]: false,
      [DISTRACTIONS.socialContext]: false,
      // Hidden words and accounts is on but does nothing until a list has entries.
      [CONTENT_FILTERS.enabled]: true,
      [CONTENT_FILTERS.words]: true,
      [CONTENT_FILTERS.accounts]: true,
      [CONTENT_FILTERS.inReels]: true,
      [CONTENT_FILTERS.inStories]: true,
      // Like thresholds start with no limit.
      [CONTENT_FILTERS.maxLikes]: 0,
      [CONTENT_FILTERS.minLikes]: 0,
      // Simplify is opt-in; once on, only the Reels entry goes unless more is chosen.
      [SIMPLIFY.enabled]: false,
      [SIMPLIFY.reelsTab]: true,
      [SIMPLIFY.exploreTab]: false,
      [SIMPLIFY.createTab]: false,
      [SIMPLIFY.callButtons]: false,
      [SIMPLIFY.messagesOnly]: false,
      [SIMPLIFY.messagesOnlySchedule]: 0,
      [SIMPLIFY.repostButton]: false,
      [SIMPLIFY.navOrder]: 0,
      [SIMPLIFY.saveButton]: false,
      [SIMPLIFY.shareButton]: false,
      [SIMPLIFY.lockReels]: false,
      [VIDEO_SPEED.enabled]: true,
      [VIDEO_SPEED.remember]: true,
      // Seek bar and picture in picture work out of the box; always-mute is opt-in.
      [VIDEO_CONTROLS.enabled]: true,
      [VIDEO_CONTROLS.seekBar]: true,
      [VIDEO_CONTROLS.pip]: true,
      [VIDEO_CONTROLS.alwaysMute]: false,
      [VIDEO_CONTROLS.reelDate]: false,
      [VIDEO_CONTROLS.reelMusic]: false,
      [VIDEO_CONTROLS.keys]: true,
      [REEL_AUTOSCROLL.enabled]: false,
      [REEL_AUTOSCROLL.plays]: 1,
      [REEL_AUTOSCROLL.skipSponsored]: true,
      // Reel limits are opt-in: 30 minutes on weekdays, the same at weekends, no count limit.
      [REEL_LIMITS.enabled]: false,
      [REEL_LIMITS.weekdayMinutes]: 30,
      [REEL_LIMITS.weekendMinutes]: -1,
      [REEL_LIMITS.reels]: 0,
      [REEL_LIMITS.strict]: false,
      [REEL_LIMITS.timer]: true,
      [DOWNLOADS.enabled]: true,
      [DOWNLOADS.inPosts]: true,
      [DOWNLOADS.inReels]: true,
      [DOWNLOADS.folder]: true,
      [DOWNLOADS.history]: true,
      [DOWNLOADS.audio]: false,
      [DOWNLOADS.voice]: true,
      [DOWNLOADS.naming]: 2,
      [DM_TEMPLATES.enabled]: true,
      // Chat tools do nothing until a chat is hidden or a person pinned; folding and the Notes row are opt-in.
      [CHAT_TOOLS.enabled]: true,
      [CHAT_TOOLS.hiddenChats]: true,
      [CHAT_TOOLS.pinned]: true,
      [CHAT_TOOLS.foldReels]: false,
      [CHAT_TOOLS.hideNotes]: false,
      [CHAT_BACKGROUNDS.enabled]: false,
      [CHAT_BACKGROUNDS.default]: 1,
      [STORY_TOOLS.enabled]: true,
      [STORY_TOOLS.copyLink]: true,
      [STORY_TOOLS.download]: true,
      [STORY_TOOLS.mentions]: true,
      [STORY_TOOLS.holdAtEnd]: false,
      [STORY_TOOLS.advance]: false,
      [STORY_TOOLS.archiveOwn]: false,
      // Profile tools work out of the box; visit history is opt-in.
      [PROFILE_TOOLS.enabled]: true,
      [PROFILE_TOOLS.menu]: true,
      [PROFILE_TOOLS.fullCounts]: true,
      [PROFILE_TOOLS.visitHistory]: false,
      [PROFILE_TOOLS.followsYou]: false,
      [PROFILE_TOOLS.bulk]: true,
      [PROFILE_TOOLS.gridStats]: false,
      // Notes show only where you wrote one, so this is on.
      [PROFILE_TOOLS.notes]: true,
      // Follower analysis shows its button; nothing is read until the user scans.
      [FOLLOWER_ANALYSIS.enabled]: true,
      [LIST_FILTER.enabled]: true,
      // Notification history stores what Instagram shows, so it is opt-in.
      [NOTIFICATION_HISTORY.enabled]: false,
      // The follow requests log stores history, so it is opt-in.
      [FOLLOW_REQUESTS.enabled]: false,
      [FOLLOW_REQUESTS.warning]: true,
      [CONFIRM_ACTIONS.enabled]: false,
      [CONFIRM_ACTIONS.likes]: true,
      [CONFIRM_ACTIONS.storyLikes]: true,
      [CONFIRM_ACTIONS.follows]: true,
      [CONFIRM_ACTIONS.unfollows]: true,
      [CONFIRM_ACTIONS.comments]: false,
      [CONFIRM_ACTIONS.reposts]: true,
      [CONFIRM_ACTIONS.calls]: true,
      [CONFIRM_ACTIONS.requests]: false,
      [CONFIRM_ACTIONS.voice]: false,
      // Accent color is opt-in: violet once on, sidebar icons untouched.
      [ACCENT.enabled]: false,
      [ACCENT.color]: 1,
      [ACCENT.icons]: false,
    });
  });

  it('persists settings under the profile key', async () => {
    await setSetting(DEFAULT_PROFILE_ID, COPY_CLEAN_LINK.inReels, false);
    expect((await loadState()).values[COPY_CLEAN_LINK.inReels]).toBe(false);
    const raw = await browser.storage.local.get('settings:default');
    expect(raw['settings:default']).toEqual({ [COPY_CLEAN_LINK.inReels]: false });
  });

  it('persists the kill switch outside every profile', async () => {
    await setKillSwitch(true);
    expect((await loadState()).killSwitch).toBe(true);
    const raw = await browser.storage.local.get('global');
    expect(raw.global).toEqual({ killSwitch: true });
  });

  it('rejects unknown settings, wrong value types and unknown profiles', async () => {
    await expect(setSetting(DEFAULT_PROFILE_ID, 'nope.enabled', true)).rejects.toThrow('Unknown setting');
    await expect(
      setSetting(DEFAULT_PROFILE_ID, COPY_CLEAN_LINK.enabled, 'yes' as unknown as boolean),
    ).rejects.toThrow('Wrong value');
    // A choice accepts only one of its listed values.
    await expect(setSetting(DEFAULT_PROFILE_ID, REEL_LIMITS.weekdayMinutes, 31)).rejects.toThrow('Wrong value');
    await expect(setSetting(DEFAULT_PROFILE_ID, REEL_LIMITS.weekdayMinutes, true)).rejects.toThrow('Wrong value');
    await expect(setSetting('p-missing', COPY_CLEAN_LINK.enabled, false)).rejects.toThrow('Unknown profile');
    expect(await browser.storage.local.get('settings:p-missing')).toEqual({});
  });

  it('does not lose concurrent writes from one page', async () => {
    await Promise.all([
      setSetting(DEFAULT_PROFILE_ID, COPY_CLEAN_LINK.inPosts, false),
      setSetting(DEFAULT_PROFILE_ID, COPY_CLEAN_LINK.inReels, false),
      setKillSwitch(true),
      recordAccountSeen('first'),
    ]);
    const state = await loadState();
    expect(state.values[COPY_CLEAN_LINK.inPosts]).toBe(false);
    expect(state.values[COPY_CLEAN_LINK.inReels]).toBe(false);
    expect(state.killSwitch).toBe(true);
    expect((await loadDirectory()).lastAccount).toBe('first');
  });

  it('notifies watchers of changes and stops after stop()', async () => {
    const seen = vi.fn();
    const watch = watchState(seen, { immediate: true });
    await vi.waitFor(() => expect(seen).toHaveBeenCalledTimes(1));
    await setKillSwitch(true);
    await vi.waitFor(() =>
      expect(seen).toHaveBeenLastCalledWith(expect.objectContaining({ state: expect.objectContaining({ killSwitch: true }) })),
    );
    watch.stop();
    const calls = seen.mock.calls.length;
    await setKillSwitch(false);
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(seen.mock.calls.length).toBe(calls);
  });

  it('ignores corrupt stored data', async () => {
    await browser.storage.local.set({
      global: 'broken',
      directory: { profiles: 'nope', accounts: { 'Bad Name': {}, ok: { profileId: 'gone' } }, lastAccount: 7 },
      'settings:default': { [COPY_CLEAN_LINK.enabled]: 'no', junk: 1 },
    });
    const { state, directory } = await loadSnapshot();
    expect(state.killSwitch).toBe(false);
    expect(state.values[COPY_CLEAN_LINK.enabled]).toBe(true);
    expect('junk' in state.values).toBe(false);
    expect(directory.profiles.map((p) => p.id)).toEqual([DEFAULT_PROFILE_ID]);
    expect(Object.keys(directory.accounts)).toEqual(['ok']);
    expect(directory.accounts.ok?.profileId).toBe(DEFAULT_PROFILE_ID);
    expect(directory.lastAccount).toBeNull();
  });
});

describe('accounts and profiles in storage', () => {
  it('keeps settings made before account detection for the first account (migration)', async () => {
    await browser.storage.local.set({ 'settings:default': { [COPY_CLEAN_LINK.inPosts]: false } });
    await recordAccountSeen('alice');
    const state = await loadState({ account: 'alice' });
    expect(state.profileId).toBe(DEFAULT_PROFILE_ID);
    expect(state.account).toBe('alice');
    expect(state.values[COPY_CLEAN_LINK.inPosts]).toBe(false);
  });

  it('isolates a second account: its own profile, defaults, and changes that stay its own', async () => {
    await recordAccountSeen('alice');
    await setSetting((await loadState({ account: 'alice' })).profileId, COPY_CLEAN_LINK.inPosts, false);
    await recordAccountSeen('bob');

    const bob = await loadState({ account: 'bob' });
    expect(bob.profileId).toBe('acct-bob');
    expect(bob.values[COPY_CLEAN_LINK.inPosts]).toBe(true);

    await setSetting(bob.profileId, COPY_CLEAN_LINK.inReels, false);
    const alice = await loadState({ account: 'alice' });
    expect(alice.values[COPY_CLEAN_LINK.inPosts]).toBe(false);
    expect(alice.values[COPY_CLEAN_LINK.inReels]).toBe(true);
    expect((await browser.storage.local.get('settings:acct-bob'))['settings:acct-bob']).toEqual({
      [COPY_CLEAN_LINK.inReels]: false,
    });
  });

  it('registers the same new account from two tabs at once without duplicates', async () => {
    await recordAccountSeen('alice');
    await Promise.all([recordAccountSeen('bob'), recordAccountSeen('bob')]);
    const directory = await loadDirectory();
    expect(directory.profiles.filter((p) => p.id === 'acct-bob')).toHaveLength(1);
  });

  it('without a confirmed account, loads the most recently seen account’s profile', async () => {
    await recordAccountSeen('alice');
    await recordAccountSeen('bob');
    const state = await loadState({ account: null });
    expect(state.profileId).toBe('acct-bob');
    expect(state.account).toBeNull();
  });

  it('links accounts to a shared profile, renames and deletes profiles', async () => {
    await recordAccountSeen('alice');
    await recordAccountSeen('bob');
    const work = await createProfile('  Work   time ');
    expect(work).toMatch(/^p-[a-z0-9]+$/);
    await linkAccount('alice', work);
    await linkAccount('bob', work);
    await setSetting(work, COPY_CLEAN_LINK.inReels, false);
    expect((await loadState({ account: 'alice' })).values[COPY_CLEAN_LINK.inReels]).toBe(false);
    expect((await loadState({ account: 'bob' })).values[COPY_CLEAN_LINK.inReels]).toBe(false);

    await renameProfile(work, 'Focus');
    expect((await loadDirectory()).profiles.find((p) => p.id === work)?.name).toBe('Focus');

    await deleteProfile(work);
    const directory = await loadDirectory();
    expect(directory.profiles.some((p) => p.id === work)).toBe(false);
    expect(directory.accounts.alice?.profileId).toBe(DEFAULT_PROFILE_ID);
    expect(directory.accounts.bob?.profileId).toBe(DEFAULT_PROFILE_ID);
    expect(await browser.storage.local.get(`settings:${work}`)).toEqual({});
    await expect(deleteProfile(DEFAULT_PROFILE_ID)).rejects.toThrow();
  });

  it('loading a deleted profile falls back to the default profile', async () => {
    const state = await loadState({ profileId: 'p-gone' });
    expect(state.profileId).toBe(DEFAULT_PROFILE_ID);
  });

  it('forgetting an account removes its link and its data, and nothing of other accounts', async () => {
    await recordAccountSeen('alice');
    await recordAccountSeen('bob');
    await browser.storage.local.set({
      [accountDataKey('bob', 'history').slice('local:'.length)]: [1, 2],
      [accountDataKey('bobby', 'history').slice('local:'.length)]: [3],
      [accountDataKey('alice', 'history').slice('local:'.length)]: [4],
    });
    await forgetAccount('bob');
    const all = await browser.storage.local.get(null);
    expect(Object.keys(all).filter((k) => k.startsWith('acct:')).sort()).toEqual([
      'acct:alice:history',
      'acct:bobby:history',
    ]);
    const directory = await loadDirectory();
    expect('bob' in directory.accounts).toBe(false);
    expect(directory.lastAccount).toBe('alice');
    // The profile stays and is reused if the account comes back.
    expect(directory.profiles.some((p) => p.id === 'acct-bob')).toBe(true);
  });

  it('watchers follow a changing target and ignore per-account data writes', async () => {
    await recordAccountSeen('alice');
    await recordAccountSeen('bob');
    let target: string | null = 'alice';
    const seen = vi.fn();
    const watch = watchState(seen, { immediate: true, target: () => ({ account: target }) });
    await vi.waitFor(() => expect(seen).toHaveBeenCalledTimes(1));
    expect(seen.mock.calls[0]?.[0].state.profileId).toBe(DEFAULT_PROFILE_ID);

    target = 'bob';
    watch.refresh();
    await vi.waitFor(() => expect(seen).toHaveBeenCalledTimes(2));
    expect(seen.mock.calls[1]?.[0].state.profileId).toBe('acct-bob');

    await browser.storage.local.set({ 'acct:bob:history': [1] });
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(seen).toHaveBeenCalledTimes(2);
    watch.stop();
  });
});

describe('dependencies', () => {
  const values = resolveValues({ [COPY_CLEAN_LINK.enabled]: false }, ALL_SETTINGS);

  it('treats an option as inactive when the setting it requires is off', () => {
    expect(values[COPY_CLEAN_LINK.inPosts]).toBe(true);
    expect(isSettingActive(COPY_CLEAN_LINK.inPosts, values, SETTINGS_BY_ID)).toBe(false);
    expect(blockingDependency(COPY_CLEAN_LINK.inPosts, values, SETTINGS_BY_ID)?.id).toBe(COPY_CLEAN_LINK.enabled);
  });

  it('reports no blocker when the chain is on', () => {
    const on = resolveValues({}, ALL_SETTINGS);
    expect(blockingDependency(COPY_CLEAN_LINK.inPosts, on, SETTINGS_BY_ID)).toBeUndefined();
  });

  it('treats a dependency cycle as off', () => {
    const defs = new Map([
      ['a', { id: 'a', featureId: 'x', type: 'toggle' as const, default: true, label: 'A', description: '', requires: 'b' }],
      ['b', { id: 'b', featureId: 'x', type: 'toggle' as const, default: true, label: 'B', description: '', requires: 'a' }],
    ]);
    expect(isSettingActive('a', { a: true, b: true }, defs)).toBe(false);
  });
});
