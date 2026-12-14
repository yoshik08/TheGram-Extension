/**
 * Addresses and names in Messages and the story viewer: thread ids from
 * /direct/t/<id>/, story owners from /stories/<username>/, the other person
 * in a chat, and the owner of a stories-tray item. Paths are not localized;
 * the tray label ("Story by …") is English. Modeled, not captured.
 */
import { CHAT_TOOLS, COMPOSER, GHOST_PAGE, RESERVED_ROOT_PATHS } from './selectors';

const USERNAME = /^[a-z0-9._]{1,30}$/;

/** The story owner of /stories/<username>/…, never highlights. */
export function storyOwner(path: string): string | null {
  const match = /^\/stories\/([^/]+)\//.exec(path);
  if (!match) return null;
  const name = decodeURIComponent(match[1]!).toLowerCase();
  return name !== 'highlights' && USERNAME.test(name) ? name : null;
}

/** The thread id of /direct/t/<id>/. */
export function threadId(path: string): string | null {
  const match = /^\/direct\/t\/([^/]+)\/?/.exec(path);
  return match && /^[A-Za-z0-9_-]{1,64}$/.test(match[1]!) ? match[1]! : null;
}

/**
 * The other person in a one-to-one chat: the first profile link in the
 * conversation that is not your own and not inside a list. Instagram shows the
 * inbox (and its Notes) beside the conversation, and the messages themselves
 * are a list; the conversation's header is neither.
 */
export function threadPeer(doc: Document, own: string | null = null): string | null {
  for (const link of Array.from(doc.querySelectorAll<HTMLAnchorElement>(GHOST_PAGE.threadProfileLink))) {
    if (link.closest(`[data-thegram], ${GHOST_PAGE.notPeerContainer}`)) continue;
    const href = link.getAttribute('href') ?? '';
    const match = /^\/([^/?#]+)\/?$/.exec(href);
    if (!match) continue;
    const name = match[1]!.toLowerCase();
    if (USERNAME.test(name) && !RESERVED_ROOT_PATHS.has(name) && name !== own) return name;
  }
  return null;
}

/** Owner of a stories-tray item, from its link or its "Story by …" label. */
export function trayOwner(item: Element): string | null {
  const href = item.getAttribute('href');
  if (href) return storyOwner(href.endsWith('/') ? href : `${href}/`);
  const label = /^Story by ([A-Za-z0-9._]{1,30})/.exec(item.getAttribute('aria-label') ?? '');
  return label ? label[1]!.toLowerCase() : null;
}

const TITLE_MAX = 120;

export interface ThreadHeader {
  /** The header block that holds the chat's title. */
  header: Element;
  /** The chat's title as Instagram shows it (a name or a group's title), or null. */
  title: string | null;
  /** The group of header buttons (calls and info), where TheGram's chat bar goes. */
  buttons: Element | null;
}

/** The open conversation's header, found from its info button. Null outside a chat or before it renders. */
export function threadHeader(doc: Document): ThreadHeader | null {
  const icon = doc.querySelector(GHOST_PAGE.threadInfoIcon);
  const button = icon?.closest('[role="button"], button') ?? null;
  if (!icon || !button) return null;
  let node: Element | null = button.parentElement;
  for (let depth = 0; node && depth < 8; depth++, node = node.parentElement) {
    const heading = node.querySelector(GHOST_PAGE.threadTitle);
    if (heading) {
      const text = heading.textContent?.replace(/\s+/g, ' ').trim() ?? '';
      return { header: node, title: text && text.length <= TITLE_MAX ? text : null, buttons: button.parentElement };
    }
  }
  return null;
}

/**
 * Where the chat bar goes: beside the header's call and info buttons. When that
 * header is not found, the top of `main`, but only once the conversation has
 * rendered (its message box exists). While Instagram still shows its loading
 * skeleton (after a restart straight into a chat) there is no place yet, so the
 * bar is not stranded above the skeleton; the caller places it on a later change.
 */
export function chatBarPlace(doc: Document): Element | null {
  const buttons = threadHeader(doc)?.buttons;
  if (buttons) return buttons;
  const main = doc.querySelector('main');
  return main?.querySelector(COMPOSER.textbox) ? main : null;
}

/** The conversation's message box: an editable textbox that is not TheGram's, preferring one labelled "Message". */
export function messageBox(doc: Document): HTMLElement | null {
  const boxes = Array.from(doc.querySelectorAll<HTMLElement>(COMPOSER.textbox)).filter((box) => !box.closest('[data-thegram]'));
  return boxes.find((box) => COMPOSER.preferredLabel.test(box.getAttribute('aria-label') ?? '')) ?? boxes[0] ?? null;
}

export interface ConversationPane {
  /** The element that holds the open conversation, without the inbox beside it. */
  pane: Element;
  /** The conversation's header, when found. */
  header: Element | null;
  /** The conversation's message box, when rendered. */
  box: HTMLElement | null;
}

/**
 * The open conversation's pane: the closest element holding both its header
 * and its message box, which leaves out the inbox column beside it. `main`
 * while either is missing (still loading, or a header Instagram labels in
 * another language), or when that element would also hold `main`. Null
 * without a `main`.
 */
export function conversationPane(doc: Document): ConversationPane | null {
  const main = doc.querySelector('main, [role="main"]');
  if (!main) return null;
  const header = threadHeader(doc)?.header ?? null;
  const box = messageBox(doc);
  let pane: Element = main;
  if (header && box) {
    let common: Element | null = header;
    while (common && !common.contains(box)) common = common.parentElement;
    if (common && !common.contains(main)) pane = common;
  }
  return { pane, header, box };
}

/** The open conversation's title, or null. */
export function threadTitle(doc: Document): string | null {
  return threadHeader(doc)?.title ?? null;
}

/** The Notes tray at the top of the inbox: the block right before the row holding the "Messages" heading. */
export function notesTray(doc: Document): Element | null {
  const column = doc.querySelector(CHAT_TOOLS.inboxColumn);
  if (!column) return null;
  const heading = Array.from(column.querySelectorAll('h1, h2, [role="heading"], span'))
    .find((el) => el.childElementCount === 0 && CHAT_TOOLS.messagesHeadings.includes(el.textContent?.trim() ?? ''));
  let row: Element | null = heading?.parentElement ?? null;
  for (let depth = 0; row && depth < 3; depth++, row = row.parentElement) {
    const tray = row.previousElementSibling;
    if (tray && tray.querySelectorAll('img').length >= 2 && !tray.querySelector(CHAT_TOOLS.inboxRow)) return tray;
  }
  return null;
}

export interface InboxRow {
  row: Element;
  /** The thread id, when the row links to its chat. */
  id: string | null;
  /** The row's title: its first piece of text. */
  title: string | null;
}

function firstText(row: Element): string | null {
  for (const leaf of Array.from(row.querySelectorAll('span, div, h3'))) {
    if (leaf.childElementCount !== 0 || leaf.closest('[data-thegram]')) continue;
    const text = leaf.textContent?.replace(/\s+/g, ' ').trim() ?? '';
    if (text) return text.length <= TITLE_MAX ? text : null;
  }
  return null;
}

/**
 * The conversation rows of the inbox within `root`: links to /direct/t/<id>/
 * (older markup) and, in the inbox column, buttons showing a picture (current
 * markup), never the Notes tray. Each with its id when known and its title.
 */
export function inboxRows(doc: Document, root: ParentNode = doc): InboxRow[] {
  const out: InboxRow[] = [];
  const seen = new Set<Element>();
  for (const link of Array.from(root.querySelectorAll(CHAT_TOOLS.inboxRow))) {
    if (link.closest('[data-thegram]')) continue;
    seen.add(link);
    out.push({ row: link, id: threadId(link.getAttribute('href') ?? ''), title: firstText(link) });
  }
  const column = doc.querySelector(CHAT_TOOLS.inboxColumn);
  if (!column) return out;
  const tray = notesTray(doc);
  const scope = root instanceof Element && !column.contains(root) && !root.contains(column) ? null : root;
  if (!scope) return out;
  // A change inside a row (a new preview line) is reported for the changed element: include the row around it.
  const around = scope instanceof Element ? scope.parentElement?.closest(CHAT_TOOLS.inboxRowButton) ?? null : null;
  const candidates = [
    ...(around && column.contains(around) ? [around] : []),
    ...(scope instanceof Element && scope.matches(CHAT_TOOLS.inboxRowButton) ? [scope] : []),
    ...Array.from((scope as ParentNode).querySelectorAll(CHAT_TOOLS.inboxRowButton)),
  ];
  for (const button of candidates) {
    if (!column.contains(button) || seen.has(button) || button.closest('[data-thegram]') || tray?.contains(button)) continue;
    if (!button.querySelector('img') || button.querySelector(CHAT_TOOLS.inboxRowButton)) continue;
    if (Array.from(seen).some((other) => other.contains(button) || button.contains(other))) continue;
    seen.add(button);
    out.push({ row: button, id: null, title: firstText(button) });
  }
  return out;
}
