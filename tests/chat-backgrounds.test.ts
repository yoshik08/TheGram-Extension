import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { FeatureHost } from '../src/core/feature-host';
import { getLiveScopeCount } from '../src/core/scope';
import { resolveValues } from '../src/core/settings/resolve';
import { accountDataKey } from '../src/core/settings/store';
import type { ExtensionState } from '../src/core/settings/types';
import { ALL_SETTINGS, CHAT_BACKGROUND_PRESETS, CHAT_BACKGROUNDS, FEATURES } from '../src/features/catalog';
import { BG_ATTR, BUTTON_NAME, CLEAR_ATTR, coversBackground, LIGHT_NOTE, SETTLE_CHECKS, threadFromPath } from '../src/features/chat-backgrounds';
import { luminance, parseCssColor } from '../src/features/oled-theme/plan';
import { FEATURE_MODULES } from '../src/features/runtime';
import { navBar } from './fixtures/instagram';

let host: FeatureHost;
let baseline: number;
const state = (overrides: Record<string, boolean | number> = {}, killSwitch = false): ExtensionState => ({
  killSwitch,
  profileId: 'default',
  account: 'alice',
  values: resolveValues({ [CHAT_BACKGROUNDS.enabled]: true, ...overrides }, ALL_SETTINGS),
});
const thread = () => `<div id="ig-root">${navBar()}<main role="main"><div class="composer"><div class="holder"><div role="textbox" contenteditable="true" aria-label="Message"></div></div></div></main></div>`;
const main = () => document.querySelector('main')!;
const flush = async () => {
  for (let i = 0; i < 6; i++) await new Promise((resolve) => setTimeout(resolve, 0));
  host.dom.flushNow();
};
const menuItems = () => Array.from(document.querySelector('[data-thegram="chat-background-menu"]')!.shadowRoot!.querySelectorAll<HTMLButtonElement>('[role="menuitem"]'));

beforeEach(() => {
  fakeBrowser.reset();
  history.pushState(null, '', '/direct/t/111/');
  document.body.innerHTML = thread();
  baseline = getLiveScopeCount();
  host = new FeatureHost(FEATURE_MODULES.filter((m) => m.id === CHAT_BACKGROUNDS.id), FEATURES, { doc: document, win: window }, { domDelayMs: 0 });
});
afterEach(() => {
  host.stopAll();
  history.pushState(null, '', '/');
  delete (document as Partial<Document>).elementsFromPoint;
  document.body.removeAttribute('style');
});

describe('Chat backgrounds', () => {
  it('reads the conversation from the path', () => {
    expect(threadFromPath('/direct/t/111/')).toBe('111');
    expect(threadFromPath('/direct/inbox/')).toBeNull();
  });

  it('is off by default', () => {
    expect(resolveValues({}, ALL_SETTINGS)[CHAT_BACKGROUNDS.enabled]).toBe(false);
  });

  it('applies the default background in conversations only', () => {
    host.apply(state());
    expect(main().getAttribute(BG_ATTR)).toBe('1');
    history.pushState(null, '', '/direct/inbox/');
    host.nav.check();
    expect(main().hasAttribute(BG_ATTR)).toBe(false);
  });

  it('keeps a per-chat choice for the account, from the button beside the message box', async () => {
    host.apply(state());
    const button = document.querySelector<HTMLButtonElement>(`[data-thegram-control="${BUTTON_NAME}"]`)!;
    expect(button.getAttribute('aria-label')).toBe('Chat background');
    button.click();
    menuItems().find((b) => b.textContent!.startsWith('Ocean'))!.click();
    await flush();
    expect(main().getAttribute(BG_ATTR)).toBe('5');
    expect(await fakeBrowser.storage.local.get(accountDataKey('alice', 'chatBackgrounds').replace('local:', ''))).toEqual({
      'acct:alice:chatBackgrounds': { '111': 5 },
    });
    // Another chat uses the default.
    history.pushState(null, '', '/direct/t/222/');
    host.nav.check();
    expect(main().getAttribute(BG_ATTR)).toBe('1');
  });

  it('removes everything when turned off', () => {
    host.apply(state());
    host.apply(state({ [CHAT_BACKGROUNDS.enabled]: false }));
    expect(document.querySelector(`[${BG_ATTR}], [data-thegram-control="${BUTTON_NAME}"]`)).toBeNull();
    expect(getLiveScopeCount()).toBe(baseline);
  });

  it('keeps each preset dark enough to read and tinted enough to see', () => {
    const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
    const secondaryText = luminance(parseCssColor('#a8a8a8')!);
    for (const preset of CHAT_BACKGROUND_PRESETS.filter((p) => p.css)) {
      const stops = (preset.css.match(/#[0-9a-f]{3,6}\b/gi) ?? []).map((hex) => luminance(parseCssColor(hex)!));
      expect(stops.length, preset.label).toBeGreaterThan(0);
      // Instagram's grey secondary text stays readable on every part of the background.
      for (const stop of stops) expect(contrast(secondaryText, stop), preset.label).toBeGreaterThanOrEqual(4.5);
      // The first versions started near black (Dusk #1c0f1f, about 0.007) and looked like no change.
      if (preset.value !== 1) expect(Math.max(...stops), preset.label).toBeGreaterThanOrEqual(0.01);
    }
  });
});

/**
 * Instagram draws the conversation on opaque layers of its own, which covered
 * the background (owner's report, 2026-12-14). happy-dom has no layout, so
 * sizes and the hit test are given here; scripts/smoke-browsers.mjs checks
 * the same in real browsers.
 */
describe('Chat backgrounds over Instagram’s own layers', () => {
  const box = (left: number, top: number, width: number, height: number) =>
    ({ left, top, width, height, right: left + width, bottom: top + height, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
  const layout = (el: Element, rect: DOMRect) => {
    el.getBoundingClientRect = () => rect;
  };
  const q = (id: string) => document.querySelector(`[data-test="${id}"]`)!;
  let hits: Mock<(x: number, y: number) => Element[]>;

  /** Inbox beside the conversation; the conversation's message list sits on an opaque black layer, as live. */
  const conversation = () => {
    document.body.innerHTML = `<div id="ig-root">${navBar()}<main role="main"><div data-test="row">
      <div data-test="inbox" style="background-color: rgb(0, 0, 0)"><a href="/direct/t/111/">friend</a></div>
      <div data-test="thread">
        <div data-test="header"><h2>friend</h2><div><div role="button"><svg aria-label="Conversation information"></svg></div></div></div>
        <div data-test="layer" style="background-color: rgb(0, 0, 0)"><div data-test="list"><div data-test="bubble" style="background-color: rgb(37, 41, 46)">Hi</div></div></div>
        <div class="composer"><div class="holder"><div role="textbox" contenteditable="true" aria-label="Message"></div></div></div>
      </div></div></main></div>`;
    layout(q('thread'), box(400, 0, 800, 1000));
    layout(q('header'), box(400, 0, 800, 80));
    layout(document.querySelector('[role="textbox"]')!, box(420, 940, 760, 40));
    layout(q('layer'), box(400, 80, 800, 850));
    layout(q('list'), box(400, 80, 800, 850));
    layout(q('bubble'), box(420, 100, 120, 40));
    hits = vi.fn((_x: number, _y: number) => ['bubble', 'list', 'layer', 'thread', 'row'].map(q));
    document.elementsFromPoint = hits;
  };
  const batch = async () => {
    document.body.append(document.createElement('span'));
    await flush();
  };

  it('paints the conversation pane, not the inbox beside it', () => {
    conversation();
    host.apply(state({ [CHAT_BACKGROUNDS.default]: 4 }));
    expect(q('thread').getAttribute(BG_ATTR)).toBe('4');
    expect(main().hasAttribute(BG_ATTR)).toBe(false);
  });

  it('makes only the large dark layer over the messages see-through', () => {
    conversation();
    host.apply(state({ [CHAT_BACKGROUNDS.default]: 4 }));
    expect(hits).toHaveBeenCalled();
    expect(q('layer').hasAttribute(CLEAR_ATTR)).toBe(true);
    // Transparent already, a message bubble, the inbox and the pane itself are left alone.
    for (const id of ['list', 'bubble', 'inbox', 'thread']) expect(q(id).hasAttribute(CLEAR_ATTR), id).toBe(false);
  });

  it('never clears a light layer or one with a picture of its own', () => {
    expect(coversBackground({ backgroundColor: 'rgb(0, 0, 0)', backgroundImage: 'none' })).toBe(true);
    expect(coversBackground({ backgroundColor: 'rgb(18, 18, 18)', backgroundImage: '' })).toBe(true);
    expect(coversBackground({ backgroundColor: 'rgb(255, 255, 255)', backgroundImage: 'none' })).toBe(false);
    expect(coversBackground({ backgroundColor: 'rgba(0, 0, 0, 0)', backgroundImage: 'none' })).toBe(false);
    expect(coversBackground({ backgroundColor: 'rgb(0, 0, 0)', backgroundImage: 'url("theme.jpg")' })).toBe(false);
  });

  it('gives the layers back on "Instagram’s own", outside a chat, and when turned off', async () => {
    conversation();
    host.apply(state({ [CHAT_BACKGROUNDS.default]: 4 }));
    document.querySelector<HTMLButtonElement>(`[data-thegram-control="${BUTTON_NAME}"]`)!.click();
    menuItems().find((b) => b.textContent!.startsWith('Instagram’s own'))!.click();
    await flush();
    expect(document.querySelector(`[${BG_ATTR}], [${CLEAR_ATTR}]`)).toBeNull();

    document.querySelector<HTMLButtonElement>(`[data-thegram-control="${BUTTON_NAME}"]`)!.click();
    menuItems().find((b) => b.textContent!.startsWith('Same as every chat'))!.click();
    await flush();
    expect(q('thread').getAttribute(BG_ATTR)).toBe('4');
    expect(q('layer').hasAttribute(CLEAR_ATTR)).toBe(true);
    history.pushState(null, '', '/direct/inbox/');
    host.nav.check();
    expect(document.querySelector(`[${BG_ATTR}], [${CLEAR_ATTR}]`)).toBeNull();

    history.pushState(null, '', '/direct/t/111/');
    host.nav.check();
    expect(q('layer').hasAttribute(CLEAR_ATTR)).toBe(true);
    host.apply(state({ [CHAT_BACKGROUNDS.enabled]: false }));
    expect(document.querySelector(`[${BG_ATTR}], [${CLEAR_ATTR}], [data-thegram-control="${BUTTON_NAME}"]`)).toBeNull();
    expect(getLiveScopeCount()).toBe(baseline);
  });

  it('stops hit-testing once the page settles, and looks again when Instagram replaces a cleared layer', async () => {
    conversation();
    host.apply(state({ [CHAT_BACKGROUNDS.default]: 4 }));
    for (let i = 0; i < SETTLE_CHECKS + 3; i++) await batch();
    const settled = hits.mock.calls.length;
    await batch();
    await batch();
    expect(hits.mock.calls.length).toBe(settled);

    // React swaps in a new layer for the message list.
    const fresh = q('layer').cloneNode(true) as Element;
    fresh.removeAttribute(CLEAR_ATTR);
    fresh.setAttribute('data-test', 'layer');
    q('layer').replaceWith(fresh);
    layout(fresh, box(400, 80, 800, 850));
    await flush();
    expect(hits.mock.calls.length).toBeGreaterThan(settled);
    expect(fresh.hasAttribute(CLEAR_ATTR)).toBe(true);
  });

  it('draws nothing while Instagram is light, and the menu says why', () => {
    conversation();
    document.body.style.setProperty('--ig-primary-background', '255, 255, 255');
    host.apply(state({ [CHAT_BACKGROUNDS.default]: 4 }));
    expect(document.querySelector(`[${BG_ATTR}], [${CLEAR_ATTR}]`)).toBeNull();
    document.querySelector<HTMLButtonElement>(`[data-thegram-control="${BUTTON_NAME}"]`)!.click();
    const note = menuItems()[0]!;
    expect(note.textContent).toContain(LIGHT_NOTE);
    expect(note.getAttribute('aria-disabled')).toBe('true');
  });
});
