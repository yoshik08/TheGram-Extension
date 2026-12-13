/**
 * Clean feed on synthetic pages. Covers PRD check 6 at fixture level: content
 * a filter hides returns when the filter is turned off.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { FeatureHost } from '../src/core/feature-host';
import { getLiveScopeCount } from '../src/core/scope';
import { resolveValues } from '../src/core/settings/resolve';
import type { ExtensionState } from '../src/core/settings/types';
import { ALL_SETTINGS, CLEAN_FEED, FEATURES } from '../src/features/catalog';
import { FEED_END, FEED_END_NOTE, HIDDEN_ATTR } from '../src/features/clean-feed';
import { FEATURE_MODULES } from '../src/features/runtime';
import { feedPage, feedPost, promotions, sponsoredPost, storiesTray, suggestedAccounts, suggestedPost } from './fixtures/instagram';

let host: FeatureHost;
let baselineScopes: number;
const state = (overrides: Record<string, boolean> = {}, killSwitch = false): ExtensionState => ({
  killSwitch,
  profileId: 'default',
  account: 'fixture.user',
  // Threads links are off by default; these tests cover every option.
  values: resolveValues({ [CLEAN_FEED.threads]: true, ...overrides }, ALL_SETTINGS),
});
const q = (selector: string) => document.querySelector(selector)!;
const hidden = (selector: string) => q(selector).getAttribute(HIDDEN_ATTR);
const settle = async () => {
  await new Promise((resolve) => setTimeout(resolve, 0));
  host.dom.flushNow();
};

beforeEach(() => {
  document.body.innerHTML = feedPage(
    feedPost('AAA111'),
    sponsoredPost('AD1'),
    suggestedPost('SUG1'),
    suggestedAccounts(),
    promotions(),
  );
  baselineScopes = getLiveScopeCount();
  host = new FeatureHost(
    FEATURE_MODULES.filter((m) => m.id === CLEAN_FEED.id),
    FEATURES,
    { doc: document, win: window },
    { domDelayMs: 0 },
  );
});

afterEach(() => host.stopAll());

describe('Clean feed', () => {
  it('is on by default and removes what Instagram inserts, leaving normal posts and Threads links alone', () => {
    host.apply({ ...state(), values: resolveValues({}, ALL_SETTINGS) });
    expect(hidden('[data-test="threads-promo"]')).toBeNull();
    host.apply(state());
    expect(hidden('[data-test="post-AD1"]')).toBe('sponsored');
    expect(hidden('[data-test="post-SUG1"]')).toBe('suggested-post');
    expect(hidden('[data-test="suggestions"]')).toBe('suggested-accounts');
    expect(hidden('[aria-label="Ask Meta AI"]')).toBe('meta-ai');
    expect(hidden('[data-test="threads-promo"]')).toBe('threads');
    expect(hidden('[data-test="post-AAA111"]')).toBeNull();
    expect(document.head.querySelector(`style[data-thegram="${CLEAN_FEED.id}"]`)?.textContent).toContain(HIDDEN_ATTR);
  });

  it('never hides the navigation bar’s Threads entry’s neighbours or posts with similar words in the caption', () => {
    document.body.innerHTML = feedPage(
      feedPost('CAP1').replace('View all 12 comments', 'Sponsored by nobody, Suggested for you is a joke'),
    );
    host.apply(state());
    expect(hidden('[data-test="post-CAP1"]')).toBeNull();
  });

  it('handles posts and suggestions that load later', async () => {
    host.apply(state());
    q('.feed').insertAdjacentHTML('beforeend', sponsoredPost('AD2') + feedPost('BBB222'));
    await settle();
    expect(hidden('[data-test="post-AD2"]')).toBe('sponsored');
    expect(hidden('[data-test="post-BBB222"]')).toBeNull();
  });

  it('shows a post again when Instagram reuses its element for a normal post', async () => {
    host.apply(state());
    const ad = q('[data-test="post-AD1"]');
    ad.innerHTML = feedPost('REUSED').replace(/^\s*<article[^>]*>|<\/article>\s*$/g, '');
    await settle();
    expect(ad.getAttribute(HIDDEN_ATTR)).toBeNull();
  });

  it('follows each option on its own', () => {
    host.apply(state({ [CLEAN_FEED.sponsored]: false, [CLEAN_FEED.metaAi]: false }));
    expect(hidden('[data-test="post-AD1"]')).toBeNull();
    expect(hidden('[aria-label="Ask Meta AI"]')).toBeNull();
    expect(hidden('[data-test="post-SUG1"]')).toBe('suggested-post');
  });

  it('PRD check 6 (fixture): turning it off brings every hidden item back, and so does the kill switch', () => {
    host.apply(state());
    host.apply(state({ [CLEAN_FEED.enabled]: false }));
    expect(document.querySelectorAll(`[${HIDDEN_ATTR}]`)).toHaveLength(0);
    expect(document.head.querySelector(`style[data-thegram="${CLEAN_FEED.id}"]`)).toBeNull();
    expect(getLiveScopeCount()).toBe(baselineScopes);
    host.apply(state());
    // Five inserted items, plus the Threads entry in the navigation bar ("Hide the Threads button").
    expect(document.querySelectorAll(`[${HIDDEN_ATTR}]`).length).toBe(6);
    expect(document.querySelector('.sidebar-more a[href*="threads"]')?.getAttribute(HIDDEN_ATTR)).toBe('threads');
    host.apply(state({}, true));
    expect(document.querySelectorAll(`[${HIDDEN_ATTR}]`)).toHaveLength(0);
    expect(host.dom.observing).toBe(false);
  });
});

describe('Clean feed: sensitive-content covers', () => {
  const cover = (id: string, heading = 'Sensitive content') => `<article data-test="post-${id}"><div class="cover"><div><span>${heading}</span><span>This photo may contain graphic content.</span></div>
    <div><div role="button" data-test="see-${id}">See post</div></div></div><img alt="" src="data:,"></article>`;
  let host3: FeatureHost;
  beforeEach(() => {
    host3 = new FeatureHost(FEATURE_MODULES.filter((m) => m.id === CLEAN_FEED.id), FEATURES, { doc: document, win: window }, { domDelayMs: 0 });
  });
  afterEach(() => host3.stopAll());
  const values = (extra: Record<string, boolean>) => ({ killSwitch: false, profileId: 'default', account: 'alice', values: resolveValues(extra, ALL_SETTINGS) });

  it('is off by default, then presses See post only inside a Sensitive content cover', () => {
    document.body.innerHTML = feedPage(cover('S1'), cover('S2', 'Something else'));
    const clicks: string[] = [];
    document.querySelectorAll('[data-test^="see-"]').forEach((b) => b.addEventListener('click', () => clicks.push(b.getAttribute('data-test')!)));
    host3.apply(values({}));
    expect(clicks).toEqual([]);
    host3.apply(values({ [CLEAN_FEED.sensitive]: true }));
    expect(clicks).toEqual(['see-S1']);
    host3.dom.flushNow();
    host3.apply(values({ [CLEAN_FEED.sensitive]: true, [CLEAN_FEED.threads]: true }));
    expect(clicks).toEqual(['see-S1', 'see-S1']); // a restart may press it once more; never another post's button
  });
});

describe('Clean feed: lives', () => {
  it('hides a live broadcast in the stories tray only when chosen', () => {
    document.body.innerHTML = feedPage(storiesTray().replace('<button type="button" aria-label="Story by two, not seen"><img alt="" src="data:,"></button>', '<button type="button" aria-label="Story by two, not seen"><img alt="" src="data:,"><span>LIVE</span></button>'));
    const host4 = new FeatureHost(FEATURE_MODULES.filter((m) => m.id === CLEAN_FEED.id), FEATURES, { doc: document, win: window }, { domDelayMs: 0 });
    const item = (who: string) => document.querySelector(`[aria-label^="Story by ${who}"]`)!.closest('li')!;
    host4.apply({ killSwitch: false, profileId: 'default', account: 'alice', values: resolveValues({}, ALL_SETTINGS) });
    expect(item('two').hasAttribute(HIDDEN_ATTR)).toBe(false);
    host4.apply({ killSwitch: false, profileId: 'default', account: 'alice', values: resolveValues({ [CLEAN_FEED.lives]: true }, ALL_SETTINGS) });
    expect(item('two').getAttribute(HIDDEN_ATTR)).toBe('live');
    expect(item('one').hasAttribute(HIDDEN_ATTR)).toBe(false);
    host4.stopAll();
    expect(item('two').hasAttribute(HIDDEN_ATTR)).toBe(false);
  });
});

describe('Clean feed: no jumping, and the end of the feed', () => {
  const note = () => document.querySelector(`[data-thegram-control="${FEED_END_NOTE}"]`);
  const all = (extra: Record<string, boolean> = {}): ExtensionState => ({
    killSwitch: false,
    profileId: 'default',
    account: 'alice',
    values: resolveValues(extra, ALL_SETTINGS),
  });
  let slow: FeatureHost;
  let scrolls: number;
  const onScroll = () => scrolls++;

  beforeEach(() => {
    history.replaceState(null, '', '/');
    document.body.innerHTML = feedPage(feedPost('F1'), feedPost('F2'));
    scrolls = 0;
    document.addEventListener('scroll', onScroll);
  });
  afterEach(() => {
    document.removeEventListener('scroll', onScroll);
    slow?.stopAll();
    vi.useRealTimers();
  });

  it('hides an inserted post before the page paints, without waiting for the batched pass', async () => {
    // A batching delay far longer than the test: only the immediate pass can hide it.
    slow = new FeatureHost(FEATURE_MODULES.filter((m) => m.id === CLEAN_FEED.id), FEATURES, { doc: document, win: window }, { domDelayMs: 60_000 });
    slow.apply(all());
    q('.feed').insertAdjacentHTML('beforeend', suggestedPost('LATE1') + sponsoredPost('LATE2') + feedPost('LATE3'));
    // Mutation observer callbacks run as microtasks, before rendering.
    await Promise.resolve();
    await Promise.resolve();
    expect(hidden('[data-test="post-LATE1"]')).toBe('suggested-post');
    expect(hidden('[data-test="post-LATE2"]')).toBe('sponsored');
    expect(hidden('[data-test="post-LATE3"]')).toBeNull();
  });

  it('hides feed items in place with no height, never with display: none (Instagram measures posts from their positions)', async () => {
    slow = new FeatureHost(FEATURE_MODULES.filter((m) => m.id === CLEAN_FEED.id), FEATURES, { doc: document, win: window }, { domDelayMs: 0 });
    slow.apply(all());
    q('.feed').insertAdjacentHTML('beforeend', suggestedPost('S1') + sponsoredPost('S2') + suggestedAccounts() + promotions());
    await new Promise((resolve) => setTimeout(resolve, 0));
    slow.dom.flushNow();
    for (const selector of ['[data-test="post-S1"]', '[data-test="post-S2"]', '[data-test="suggestions"]']) {
      expect(q(selector).hasAttribute(HIDDEN_ATTR)).toBe(true);
      const style = getComputedStyle(q(selector));
      expect(style.display).not.toBe('none');
      expect(style.height).toBe('0px');
      expect(style.visibility).toBe('hidden');
      expect(style.overflow).toBe('hidden');
    }
    // Small items outside the feed list are still removed from the layout.
    expect(getComputedStyle(q('[aria-label="Ask Meta AI"]')).display).toBe('none');
    expect(getComputedStyle(q('[data-test="post-F1"]')).height).not.toBe('0px');
  });

  /** Fake timers for the feature's own waits; the watcher delivers through flushNow. */
  const start = (extra: Record<string, boolean> = {}) => {
    slow = new FeatureHost(FEATURE_MODULES.filter((m) => m.id === CLEAN_FEED.id), FEATURES, { doc: document, win: window }, { domDelayMs: 60_000 });
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    slow.apply(all(extra));
  };
  const add = (html: string) => {
    q('.feed').insertAdjacentHTML('beforeend', html);
    slow.dom.flushNow();
  };

  it('asks Instagram for more while only hidden posts arrive, a bounded number of times, then explains with a note', () => {
    start();
    for (let i = 0; i < FEED_END.maxNudges; i++) {
      add(suggestedPost(`S${i}a`) + suggestedPost(`S${i}b`));
      vi.advanceTimersByTime(FEED_END.nudgeDelayMs);
      expect(scrolls).toBe(i + 1);
      expect(note()).toBeNull();
    }
    add(suggestedPost('LAST'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs);
    expect(scrolls).toBe(FEED_END.maxNudges);
    expect(note()?.textContent).toContain(`hid ${FEED_END.maxNudges * 2 + 1} suggested or sponsored posts`);
    // After the list of posts, not inside Instagram's list.
    expect(q('.feed').contains(note())).toBe(false);
  });

  it('shows the note when Instagram loads nothing after a nudge', () => {
    start();
    add(sponsoredPost('AD9'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs);
    expect(scrolls).toBe(1);
    expect(note()).toBeNull();
    vi.advanceTimersByTime(FEED_END.quietMs);
    expect(note()?.textContent).toContain('hid 1 suggested or sponsored post after this');
  });

  it('waits while Instagram still shows its loading spinner, a bounded number of times', () => {
    document.body.insertAdjacentHTML('beforeend', '<main><div role="progressbar" data-visualcompletion="loading-state"></div></main>');
    start();
    add(sponsoredPost('AD9'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs);
    expect(note()).toBeNull();
    // A slow fetch that ends with a shown post: no note at all.
    add(feedPost('NEW1'));
    vi.advanceTimersByTime(FEED_END.quietMs * (FEED_END.loaderWaits + 1));
    expect(note()).toBeNull();
    // A spinner that never ends: the note shows after the extra waits.
    add(suggestedPost('S1'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs * FEED_END.loaderWaits);
    expect(note()).toBeNull();
    vi.advanceTimersByTime(FEED_END.quietMs);
    expect(note()?.textContent).toContain('hid 1 suggested or sponsored post after this');
  });

  it('a shown post resets the count and removes the note', () => {
    start();
    add(suggestedPost('S1'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs);
    expect(note()).not.toBeNull();
    add(feedPost('NEW1'));
    expect(note()).toBeNull();
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs);
    expect(scrolls).toBe(1);
    expect(note()).toBeNull();
  });

  it('"Show suggested posts" shows them on this page, and later ones too; sponsored stay hidden', () => {
    start();
    add(suggestedPost('S1') + sponsoredPost('AD1'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs);
    (note()!.querySelector('button') as HTMLButtonElement).click();
    expect(hidden('[data-test="post-S1"]')).toBeNull();
    expect(hidden('[data-test="post-AD1"]')).toBe('sponsored');
    expect(note()).toBeNull();
    add(suggestedPost('S2'));
    expect(hidden('[data-test="post-S2"]')).toBeNull();
  });

  it('the note can be turned off on its own, stays off other pages, and goes when the feature stops', () => {
    start({ [CLEAN_FEED.endNote]: false });
    add(suggestedPost('S1'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs);
    expect(scrolls).toBe(1);
    expect(note()).toBeNull();

    slow.apply(all());
    history.replaceState(null, '', '/someone/');
    add(suggestedPost('S2'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs);
    expect(note()).toBeNull();

    history.replaceState(null, '', '/');
    slow.apply(all({ [CLEAN_FEED.threads]: true })); // restart on Home
    add(suggestedPost('S3'));
    vi.advanceTimersByTime(FEED_END.nudgeDelayMs + FEED_END.quietMs);
    expect(note()).not.toBeNull();
    slow.stopAll();
    expect(note()).toBeNull();
  });
});
