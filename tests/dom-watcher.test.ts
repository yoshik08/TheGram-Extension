import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DomWatcher } from '../src/instagram/dom-watcher';
import { NavigationWatcher } from '../src/instagram/navigation';

const tick = () => new Promise((resolve) => setTimeout(resolve, 0));

let watcher: DomWatcher;

beforeEach(() => {
  document.body.innerHTML = '<main id="root"></main>';
  history.replaceState(null, '', '/');
  watcher = new DomWatcher(document, { delayMs: 0 });
});

afterEach(() => {
  history.replaceState(null, '', '/');
});

describe('DomWatcher', () => {
  it('immediate subscribers get added elements in the observer callback, before any timer, and skip TheGram nodes', async () => {
    const slow = new DomWatcher(document, { delayMs: 60_000 });
    const now: Element[] = [];
    const later: Element[] = [];
    const offNow = slow.subscribe((roots) => now.push(...roots), { immediate: true });
    const offLater = slow.subscribe((roots) => later.push(...roots));
    const root = document.getElementById('root')!;
    const post = document.createElement('article');
    const ours = document.createElement('div');
    ours.setAttribute('data-thegram', 'x');
    root.append(post, ours);
    await Promise.resolve();
    await Promise.resolve();
    expect(now).toEqual([post]);
    expect(later).toEqual([]);
    slow.flushNow();
    expect(later).toEqual([post]);
    offLater();
    expect(slow.observing).toBe(true);
    offNow();
    expect(slow.observing).toBe(false);
  });

  it('the same function may be subscribed both ways and unsubscribed separately', async () => {
    const calls: string[] = [];
    const listener = () => calls.push('x');
    const off1 = watcher.subscribe(listener, { immediate: true });
    const off2 = watcher.subscribe(listener);
    expect(watcher.subscriberCount).toBe(2);
    off1();
    expect(watcher.subscriberCount).toBe(1);
    document.getElementById('root')!.append(document.createElement('p'));
    await tick();
    watcher.flushNow();
    expect(calls).toEqual(['x']);
    off2();
    expect(watcher.observing).toBe(false);
  });

  it('observes only while subscribed', () => {
    expect(watcher.observing).toBe(false);
    const unsubscribe = watcher.subscribe(() => undefined);
    expect(watcher.observing).toBe(true);
    unsubscribe();
    expect(watcher.observing).toBe(false);
  });

  it('delivers only the top-most added elements, batched', async () => {
    const batches: Element[][] = [];
    const unsubscribe = watcher.subscribe((roots) => batches.push([...roots]));
    const root = document.getElementById('root')!;
    const outer = document.createElement('section');
    const inner = document.createElement('article');
    root.append(outer);
    outer.append(inner);
    await tick();
    watcher.flushNow();
    const delivered = batches.flat();
    expect(delivered).toContain(outer);
    expect(delivered).not.toContain(inner);
    unsubscribe();
  });

  it('ignores nodes TheGram injected', async () => {
    const listener = vi.fn();
    const unsubscribe = watcher.subscribe(listener);
    const own = document.createElement('button');
    own.setAttribute('data-thegram', '');
    document.body.append(own);
    await tick();
    watcher.flushNow();
    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });

  it('collapses an oversized batch into one body delivery', async () => {
    const small = new DomWatcher(document, { delayMs: 0, maxPending: 3 });
    const batches: Element[][] = [];
    const unsubscribe = small.subscribe((roots) => batches.push([...roots]));
    for (let i = 0; i < 10; i++) document.body.append(document.createElement('div'));
    await tick();
    small.flushNow();
    expect(batches.flat()).toEqual([document.body]);
    unsubscribe();
  });

  it('keeps delivering to other subscribers when one throws', async () => {
    const onError = vi.fn();
    const safe = new DomWatcher(document, { delayMs: 0, onError });
    const good = vi.fn();
    const a = safe.subscribe(() => {
      throw new Error('boom');
    });
    const b = safe.subscribe(good);
    document.body.append(document.createElement('div'));
    await tick();
    safe.flushNow();
    expect(onError).toHaveBeenCalled();
    expect(good).toHaveBeenCalled();
    a();
    b();
  });
});

describe('DomWatcher: listeners removed during a flush', () => {
  it('does not call a listener that an earlier listener unsubscribed in the same flush', async () => {
    const late = vi.fn();
    let unsubscribeLate: () => void = () => undefined;
    // The first subscriber stops the second, as an account change stops every feature.
    const unsubscribeFirst = watcher.subscribe(() => unsubscribeLate());
    unsubscribeLate = watcher.subscribe(late);
    document.getElementById('root')!.append(document.createElement('section'));
    await tick();
    watcher.flushNow();
    expect(late).not.toHaveBeenCalled();
    unsubscribeFirst();
  });
});

describe('NavigationWatcher', () => {
  it('does not call a listener that an earlier listener unsubscribed for the same navigation', () => {
    const nav = new NavigationWatcher(window, watcher);
    const late = vi.fn();
    let unsubscribeLate: () => void = () => undefined;
    const unsubscribeFirst = nav.subscribe(() => unsubscribeLate());
    unsubscribeLate = nav.subscribe(late);
    history.pushState(null, '', '/explore/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(late).not.toHaveBeenCalled();
    unsubscribeFirst();
  });

  it('detects client-side navigation on the next DOM flush, without timers', async () => {
    const nav = new NavigationWatcher(window, watcher);
    const seen: string[] = [];
    const unsubscribe = nav.subscribe((url) => seen.push(url.pathname));
    history.pushState(null, '', '/reels/ABC/');
    document.body.append(document.createElement('div')); // Instagram re-renders on navigation
    await tick();
    watcher.flushNow();
    expect(seen).toEqual(['/reels/ABC/']);
    unsubscribe();
    expect(nav.active).toBe(false);
    expect(watcher.observing).toBe(false);
  });

  it('detects back and forward navigation via popstate', () => {
    const nav = new NavigationWatcher(window, watcher);
    const listener = vi.fn();
    const unsubscribe = nav.subscribe(listener);
    history.pushState(null, '', '/direct/inbox/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    history.pushState(null, '', '/');
    window.dispatchEvent(new PopStateEvent('popstate'));
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
