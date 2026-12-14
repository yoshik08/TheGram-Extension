/**
 * Chat backgrounds (FEATURES.md: dm.chat-backgrounds). In a conversation
 * (/direct/t/<id>/), the conversation's pane gets the chosen background: the
 * chat's own choice, kept for the confirmed account under
 * accountDataKey(account, 'chatBackgrounds'), else the default setting.
 * A button before the message box opens a menu to choose one for this chat.
 *
 * Instagram draws the conversation on opaque layers of its own, which hid a
 * background set on the pane (owner's report, 2026-12-14). The large, dark,
 * opaque layers over the message area are found by hit-testing a few points
 * (CHAT_PANE) and made see-through; bubbles, menus, pictures and light
 * surfaces are never touched. Hit-testing runs only for a bounded number of
 * page changes after the chat, its pane or a cleared layer changes.
 *
 * Attributes and a stylesheet only; stopping removes all of them.
 */
import { storage } from 'wxt/utils/storage';
import type { FeatureContext, FeatureModule } from '../../core/feature';
import { accountDataKey } from '../../core/settings/store';
import { conversationPane, type ConversationPane } from '../../instagram/direct';
import { CHAT_PANE, THEME_VARIABLES } from '../../instagram/selectors';
import { INJECTED_CONTROL_STYLES } from '../../ui/control-styles';
import { createIcon } from '../../ui/icons';
import { PageMenu, type PageMenuItem } from '../../ui/page-menu';
import { CHAT_BACKGROUND_PRESETS, CHAT_BACKGROUNDS } from '../catalog';
import { findComposer } from '../dm-templates';
import { DARK_LUMINANCE, luminance, parseCssColor } from '../oled-theme/plan';

export const BG_ATTR = 'data-thegram-chat-bg';
/** Set on Instagram's own layers that would cover the background; the stylesheet makes them see-through. */
export const CLEAR_ATTR = 'data-thegram-chat-clear';
export const BUTTON_NAME = 'chat-background';
const BUTTON_SELECTOR = `[data-thegram-control="${BUTTON_NAME}"]`;
const MAX_CHATS = 200;
/** Page changes to keep hit-testing after the chat, its pane or a cleared layer changes (lazy rendering). */
export const SETTLE_CHECKS = 12;
export const LIGHT_NOTE = 'Shows only while Instagram is dark';

export function threadFromPath(path: string): string | null {
  const match = /^\/direct\/t\/([A-Za-z0-9_-]{1,64})\/?/.exec(path);
  return match ? match[1]! : null;
}

const STYLES = `${INJECTED_CONTROL_STYLES}
${CHAT_BACKGROUND_PRESETS.filter((p) => p.css)
  .map((p) => `[${BG_ATTR}="${p.value}"] { background: ${p.css} !important; }`)
  .join('\n')}
[${BG_ATTR}] [${CLEAR_ATTR}] { background-color: transparent !important; }
.ih-control${BUTTON_SELECTOR} { flex: none; }
${BUTTON_SELECTOR} svg[data-icon='moon'] { display: block; }
`;

/** A layer that would hide the background: an opaque dark color and no picture of its own. */
export function coversBackground(style: Pick<CSSStyleDeclaration, 'backgroundColor' | 'backgroundImage'>): boolean {
  const color = parseCssColor(style.backgroundColor);
  return !!color && luminance(color) < DARK_LUMINANCE && (!style.backgroundImage || style.backgroundImage === 'none');
}

function startChatBackgrounds(ctx: FeatureContext): void {
  const { doc, win, scope, values, dom, nav, account } = ctx;
  const fallback = Number(values[CHAT_BACKGROUNDS.default] ?? 1);
  const key = account ? accountDataKey(account, 'chatBackgrounds') : null;
  let perChat: Record<string, number> = {};
  const menu = new PageMenu(doc, scope, 'chat-background-menu');

  let painted: Element | null = null;
  const cleared = new Set<Element>();
  let checkedPane: Element | null = null;
  let checkedThread: string | null = null;
  let checksLeft = 0;

  /** Instagram shows its light appearance: the presets are dark, so they are not drawn. Unknown counts as dark. */
  const lightPage = (): boolean => {
    const body = doc.body;
    if (!body) return false;
    const style = win.getComputedStyle(body);
    const page = parseCssColor(style.getPropertyValue(THEME_VARIABLES.pageBackground).trim()) ?? parseCssColor(style.backgroundColor);
    return !!page && luminance(page) >= DARK_LUMINANCE;
  };

  const release = () => {
    painted?.removeAttribute(BG_ATTR);
    painted = null;
    for (const element of cleared) element.removeAttribute(CLEAR_ATTR);
    cleared.clear();
    checkedPane = null;
    checkedThread = null;
    checksLeft = 0;
  };
  scope.add(() => {
    release();
    for (const element of Array.from(doc.querySelectorAll(`[${BG_ATTR}], [${CLEAR_ATTR}]`))) {
      element.removeAttribute(BG_ATTR);
      element.removeAttribute(CLEAR_ATTR);
    }
    for (const button of Array.from(doc.querySelectorAll(BUTTON_SELECTOR))) button.remove();
  });

  /** Marks the layers over the message area that would hide the background. True when it marked any. */
  const clearCovers = ({ pane, header, box }: ConversationPane): boolean => {
    if (typeof doc.elementsFromPoint !== 'function') return false;
    const area = pane.getBoundingClientRect();
    const top = header && pane.contains(header) ? Math.max(area.top, header.getBoundingClientRect().bottom) : area.top;
    const bottom = box && pane.contains(box) ? Math.min(area.bottom, box.getBoundingClientRect().top) : area.bottom;
    const width = area.right - area.left;
    const height = bottom - top;
    if (width < CHAT_PANE.minSide || height < CHAT_PANE.minSide) return false;
    let marked = false;
    const seen = new Set<Element>();
    for (const [fx, fy] of CHAT_PANE.samples) {
      for (const element of doc.elementsFromPoint(area.left + width * fx, top + height * fy)) {
        // Topmost first: what lies under the pane is not over it.
        if (element === pane) break;
        if (seen.has(element) || cleared.has(element)) continue;
        seen.add(element);
        if (!pane.contains(element) || element.closest('[data-thegram]')) continue;
        const rect = element.getBoundingClientRect();
        if (rect.width < width * CHAT_PANE.minWidth || rect.height < height * CHAT_PANE.minHeight) continue;
        if (!coversBackground(win.getComputedStyle(element))) continue;
        element.setAttribute(CLEAR_ATTR, '');
        cleared.add(element);
        marked = true;
      }
    }
    return marked;
  };

  const paint = (found: ConversationPane, value: number, thread: string) => {
    const { pane } = found;
    if (painted !== pane) painted?.removeAttribute(BG_ATTR);
    painted = pane;
    if (pane.getAttribute(BG_ATTR) !== String(value)) pane.setAttribute(BG_ATTR, String(value));
    // Instagram replaced or moved a cleared layer: forget it and look again.
    let stale = false;
    for (const element of cleared) {
      if (element.isConnected && pane.contains(element)) continue;
      element.removeAttribute(CLEAR_ATTR);
      cleared.delete(element);
      stale = true;
    }
    if (stale || pane !== checkedPane || thread !== checkedThread) {
      checkedPane = pane;
      checkedThread = thread;
      checksLeft = SETTLE_CHECKS;
    }
    if (checksLeft > 0) {
      checksLeft--;
      if (clearCovers(found)) checksLeft = SETTLE_CHECKS;
    }
  };

  const apply = () => {
    const thread = threadFromPath(nav.url.pathname);
    if (!thread) {
      release();
      return;
    }
    ensureButton();
    const value = perChat[thread] ?? fallback;
    const found = value !== 0 && !lightPage() ? conversationPane(doc) : null;
    if (found) paint(found, value, thread);
    else release();
  };

  const ensureButton = () => {
    const box = findComposer(doc);
    const holder = box?.parentElement;
    if (!box || !holder || holder.parentElement?.querySelector(`:scope > ${BUTTON_SELECTOR}`)) return;
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ih-control';
    button.setAttribute('data-thegram', '');
    button.setAttribute('data-thegram-control', BUTTON_NAME);
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Chat background');
    button.title = 'Chat background (TheGram)';
    button.append(createIcon(doc, 'moon'));
    holder.before(button);
  };

  const choose = async (thread: string, value: number | null) => {
    if (value === null) delete perChat[thread];
    else perChat[thread] = value;
    apply();
    if (!key) return;
    const entries = Object.entries(perChat).slice(-MAX_CHATS);
    perChat = Object.fromEntries(entries);
    await storage.setItem(key, perChat).catch(() => ctx.warn('chat backgrounds: not saved'));
  };

  scope.listen(
    doc,
    'click',
    (event) => {
      const button = (event.target as Element | null)?.closest?.<HTMLElement>(BUTTON_SELECTOR);
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      const thread = threadFromPath(nav.url.pathname);
      if (!thread) return;
      if (menu.opener === button) {
        menu.close(true);
        return;
      }
      const current = perChat[thread];
      const items: PageMenuItem[] = [
        { id: 'default', label: 'Same as every chat', detail: current === undefined ? 'current' : undefined },
        ...CHAT_BACKGROUND_PRESETS.map((p) => ({ id: String(p.value), label: p.label, detail: current === p.value ? 'current' : undefined })),
      ];
      // The presets are dark; say why nothing changes instead of choosing silently.
      if (lightPage()) items.unshift({ id: 'light', label: LIGHT_NOTE, disabled: true });
      menu.open(button, 'Background for this chat', items, (id) => {
        if (id === 'light') return;
        void choose(thread, id === 'default' ? null : Number(id));
        menu.close(true);
      });
    },
    { capture: true },
  );

  scope.add(dom.subscribe(apply));
  scope.add(nav.subscribe(apply));
  apply();
  if (key) {
    void storage.getItem<Record<string, number>>(key).then((stored) => {
      if (scope.disposed || !stored || typeof stored !== 'object') return;
      perChat = Object.fromEntries(
        Object.entries(stored).filter(([thread, v]) => /^[A-Za-z0-9_-]{1,64}$/.test(thread) && CHAT_BACKGROUND_PRESETS.some((p) => p.value === v)),
      );
      apply();
    });
  }
}

export const chatBackgroundsModule: FeatureModule = {
  id: CHAT_BACKGROUNDS.id,
  styles: STYLES,
  start: startChatBackgrounds,
};
