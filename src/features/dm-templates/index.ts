/**
 * Message templates (FEATURES.md: dm.templates). In a conversation, a button
 * placed just before the message box (and Alt+T inside it) opens TheGram's
 * menu with the templates of the active settings profile. Choosing one
 * inserts it at the caret with the browser's own text insertion, so the
 * page's editor handles it like typing; nothing is sent. "Save this message
 * as a template" adds the box's current text to the list.
 */
import type { FeatureContext, FeatureModule } from '../../core/feature';
import { loadList, saveList, TEMPLATE_LIMIT, watchList } from '../../core/settings/lists';
import { messageBox } from '../../instagram/direct';
import { COMPOSER } from '../../instagram/selectors';
import { INJECTED_CONTROL_STYLES } from '../../ui/control-styles';
import { createIcon } from '../../ui/icons';
import { PageMenu, type PageMenuItem } from '../../ui/page-menu';
import { DM_TEMPLATES } from '../catalog';

export const CONTROL_NAME = 'dm-templates';
const CONTROL_SELECTOR = `[data-thegram-control="${CONTROL_NAME}"]`;
const SAVE_ID = '__save';

/** The conversation's message box, preferring one labelled "Message…" (src/instagram/direct.ts). */
export const findComposer = messageBox;

/** Put text at the caret of an editable element, as typing would. */
export function insertText(box: HTMLElement, text: string): void {
  box.focus();
  const doc = box.ownerDocument;
  const selection = doc.getSelection();
  if (selection && !box.contains(selection.anchorNode)) {
    // Caret outside the box: place it at the end.
    const range = doc.createRange();
    range.selectNodeContents(box);
    range.collapse(false);
    selection.removeAllRanges();
    selection.addRange(range);
  }
  const inserted = typeof doc.execCommand === 'function' && doc.execCommand('insertText', false, text);
  if (!inserted) {
    box.append(doc.createTextNode(text));
    box.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: text }));
  }
}

const STYLES = `${INJECTED_CONTROL_STYLES}
${CONTROL_SELECTOR} svg[data-icon='copy'] { display: block; }
.ih-control${CONTROL_SELECTOR} { flex: none; }
`;

function preview(text: string): string {
  return text.length > 60 ? `${text.slice(0, 57)}…` : text;
}

function startDmTemplates(ctx: FeatureContext): void {
  const { doc, scope, dom, nav } = ctx;
  let profileId = ctx.state().profileId;
  let templates: string[] = [];
  let stopWatch: (() => void) | null = null;
  const menu = new PageMenu(doc, scope, 'templates-menu');

  const buttonFor = () => {
    const button = doc.createElement('button');
    button.type = 'button';
    button.className = 'ih-control';
    button.setAttribute('data-thegram', '');
    button.setAttribute('data-thegram-control', CONTROL_NAME);
    button.setAttribute('aria-haspopup', 'menu');
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-label', 'Message templates');
    button.title = 'Message templates (Alt+T)';
    button.append(createIcon(doc, 'copy'));
    return button;
  };

  const ensureButton = () => {
    if (!nav.url.pathname.startsWith(COMPOSER.pathPrefix)) return;
    const box = findComposer(doc);
    const holder = box?.parentElement;
    if (!box || !holder || holder.parentElement?.querySelector(`:scope > ${CONTROL_SELECTOR}`)) return;
    holder.before(buttonFor());
  };
  scope.add(() => {
    for (const button of Array.from(doc.querySelectorAll(CONTROL_SELECTOR))) button.remove();
  });

  const items = (): PageMenuItem[] => {
    const box = findComposer(doc);
    const typed = box?.textContent?.trim() ?? '';
    const list: PageMenuItem[] = templates.map((text, index) => ({ id: String(index), label: preview(text) }));
    if (list.length === 0) list.push({ id: '__none', label: 'No templates yet', disabled: true });
    list.push({
      id: SAVE_ID,
      label: 'Save this message as a template',
      disabled: !typed || templates.includes(typed) || templates.length >= TEMPLATE_LIMIT,
    });
    return list;
  };

  const choose = async (id: string) => {
    const box = findComposer(doc);
    if (!box) return;
    if (id === SAVE_ID) {
      const typed = box.textContent?.trim() ?? '';
      if (!typed) return;
      try {
        templates = await saveList(profileId, 'dmTemplates', [...templates, typed]);
        if (!scope.disposed) {
          menu.setItems(items());
          menu.setStatus('Template saved');
        }
      } catch {
        if (!scope.disposed) menu.setStatus("Couldn't save the template");
      }
      return;
    }
    const text = templates[Number(id)];
    if (text === undefined) return;
    menu.close(false);
    insertText(box, text);
  };

  const open = (anchor: HTMLElement) => {
    menu.open(anchor, 'Message templates', items(), (id) => void choose(id));
  };

  scope.listen(
    doc,
    'click',
    (event) => {
      const button = (event.target as Element | null)?.closest?.<HTMLElement>(CONTROL_SELECTOR);
      if (!button) return;
      event.preventDefault();
      event.stopPropagation();
      if (menu.opener === button) menu.close(true);
      else open(button);
    },
    { capture: true },
  );
  scope.listen(
    doc,
    'keydown',
    (event) => {
      if (!event.altKey || event.ctrlKey || event.metaKey || event.key.toLowerCase() !== 't') return;
      const box = findComposer(doc);
      if (!box || !box.contains(event.target as Node)) return;
      event.preventDefault();
      event.stopPropagation();
      const button = box.parentElement?.parentElement?.querySelector<HTMLElement>(`:scope > ${CONTROL_SELECTOR}`);
      open(button ?? box);
    },
    { capture: true },
  );

  const load = (id: string) => {
    stopWatch?.();
    stopWatch = watchList(id, 'dmTemplates', (list) => {
      if (id === profileId) templates = list;
    });
    void loadList(id, 'dmTemplates').then((list) => {
      if (!scope.disposed && id === profileId) templates = list;
    });
  };
  scope.add(() => stopWatch?.());
  ctx.onState((state) => {
    if (state.profileId === profileId) return;
    profileId = state.profileId;
    load(profileId);
  });
  load(profileId);

  scope.add(dom.subscribe(() => ensureButton()));
  scope.add(nav.subscribe(() => ensureButton()));
  ensureButton();
}

export const dmTemplatesModule: FeatureModule = {
  id: DM_TEMPLATES.id,
  styles: STYLES,
  start: startDmTemplates,
};
