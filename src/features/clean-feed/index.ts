/**
 * Clean feed (FEATURES.md: filter.clean-feed). Quietly removes what
 * Instagram inserts: sponsored posts, suggested posts and accounts, Meta AI
 * and Threads promotions. "As if nothing happened": items vanish with no
 * placeholder, and come back the moment the feature stops.
 *
 * Hiding is one attribute plus one stylesheet, so stopping restores every
 * item by removing the attribute. Only added subtrees are examined; a post
 * whose content is replaced (recycled nodes) is examined again and shown if
 * its label no longer matches.
 *
 * Posts are examined the moment Instagram inserts them, before the page
 * paints (an immediate DomWatcher subscription). A post shown at full height
 * and hidden a moment later made the feed jump up and down, because
 * Instagram's feed keeps measuring its posts while it scrolls.
 *
 * Hidden posts stay in the page with no height, never `display: none`.
 * Instagram's feed (a virtual list) measures each post as the distance from
 * its top to the next post's top. A `display: none` element reports its top
 * as the top of the screen, so the posts around it were stored with sizes
 * such as 1691 px or -468 px. With those, the feed jumped on its own, left
 * the screen blank or stopped scrolling (seen live, 2026-12-14). A post with
 * no height keeps its real place, so every stored size is right.
 *
 * The end of the feed. Once the posts from followed accounts run out,
 * Instagram sends only suggested posts. Hiding them leaves nothing new on the
 * page, and the page no longer grows, so Instagram can miss that more should
 * be loaded. While hidden posts pile up at the end of the feed and the
 * reader is near it, TheGram tells Instagram the page scrolled, a few times
 * at most. Then a note at the end of the feed says why nothing new appears,
 * with a button that shows the suggested posts on this page. While
 * Instagram's spinner is shown, the note waits a little longer.
 */
import type { FeatureContext, FeatureModule } from '../../core/feature';
import { CLEAN_FEED as SELECT, FOLLOW_TEXTS, SELECTORS } from '../../instagram/selectors';
import { noteStyles } from '../../ui/inpage';
import { CLEAN_FEED } from '../catalog';

export const HIDDEN_ATTR = 'data-thegram-hidden';
export const FEED_END_NOTE = 'feed-end';
const NOTE_SELECTOR = `[data-thegram-control="${FEED_END_NOTE}"]`;

/** Limits for the end of the feed. Bounded, so hidden suggestions never load without end. */
export const FEED_END = {
  /** Wait after a batch of hidden posts before telling Instagram the page scrolled. */
  nudgeDelayMs: 600,
  /** Batches of only hidden posts to ask for before giving up and showing the note. */
  maxNudges: 4,
  /** With nothing new this long after a nudge, Instagram is not loading more: show the note. */
  quietMs: 2500,
  /** Extra quiet waits while Instagram's spinner is still shown (a slow fetch), before the note shows anyway. */
  loaderWaits: 3,
  /** "Near the end": the last shown post ends within this many screen heights. */
  nearScreens: 2,
} as const;

export type HiddenReason = 'sponsored' | 'suggested-post' | 'suggested-reels' | 'ai' | 'suggested-accounts' | 'meta-ai' | 'threads' | 'live';

/** Texts at the top of a post, where Instagram prints "Sponsored" or "Suggested for you". */
export function headerTexts(article: Element, limit = SELECT.headerTextNodes): string[] {
  const doc = article.ownerDocument;
  const walker = doc.createTreeWalker(article, 4 /* NodeFilter.SHOW_TEXT */);
  const texts: string[] = [];
  for (let node = walker.nextNode(); node && texts.length < limit; node = walker.nextNode()) {
    const text = node.textContent?.trim();
    if (text) texts.push(text);
  }
  return texts;
}

function textIn(texts: readonly string[], labels: readonly string[]): boolean {
  return texts.some((text) => labels.includes(text));
}

/** The block a "Suggested for you" heading belongs to: the nearest ancestor holding several Follow buttons. */
export function suggestionsBlock(heading: Element): Element | null {
  let node = heading.parentElement;
  for (let depth = 0; node && depth < SELECT.blockMaxDepth; depth++, node = node.parentElement) {
    if (node.matches('main, body, [role="main"]') || node.querySelector(SELECTORS.postContainer)) return null;
    const follows = Array.from(node.querySelectorAll('button, [role="button"]')).filter((b) =>
      FOLLOW_TEXTS.has(b.textContent?.trim() ?? ''),
    );
    if (follows.length >= SELECT.blockMinFollowButtons) return node;
  }
  return null;
}

/** The block a "Suggested reels" heading belongs to: the nearest ancestor holding at least two reel links and no post. */
export function reelsBlock(heading: Element): Element | null {
  let node = heading.parentElement;
  for (let depth = 0; node && depth < SELECT.blockMaxDepth; depth++, node = node.parentElement) {
    if (node.matches('main, body, [role="main"]') || node.querySelector(SELECTORS.postContainer)) return null;
    if (node.querySelectorAll('a[href*="/reel/"], a[href*="/reels/"]').length >= 2) return node;
  }
  return null;
}

function startCleanFeed(ctx: FeatureContext): void {
  const { doc, scope, values, dom } = ctx;
  const on = {
    sponsored: values[CLEAN_FEED.sponsored] === true,
    suggestedPosts: values[CLEAN_FEED.suggestedPosts] === true,
    suggestedAccounts: values[CLEAN_FEED.suggestedAccounts] === true,
    metaAi: values[CLEAN_FEED.metaAi] === true,
    threads: values[CLEAN_FEED.threads] === true,
    sensitive: values[CLEAN_FEED.sensitive] === true,
    lives: values[CLEAN_FEED.lives] === true,
    suggestedReels: values[CLEAN_FEED.suggestedReels] === true,
    ai: values[CLEAN_FEED.aiPosts] === true,
  };
  /** Covers already opened, so a user who covers a post again is not overridden. */
  const opened = new WeakSet<Element>();

  const hide = (element: Element, reason: HiddenReason) => {
    if (element.getAttribute(HIDDEN_ATTR) !== reason) element.setAttribute(HIDDEN_ATTR, reason);
  };
  // Everything comes back when the feature stops.
  scope.add(() => {
    for (const element of Array.from(doc.querySelectorAll(`[${HIDDEN_ATTR}]`))) element.removeAttribute(HIDDEN_ATTR);
  });

  /** Set by the note's "Show suggested posts": suggestions stay visible until the feature restarts. */
  let showSuggestions = false;
  const checksPosts = () => on.sponsored || on.suggestedPosts || on.suggestedReels || on.ai;

  /** Hide or show one post. True when the post is hidden afterwards. */
  const checkPost = (article: Element): boolean => {
    const texts = headerTexts(article);
    if (on.sponsored && textIn(texts, SELECT.sponsoredLabels)) hide(article, 'sponsored');
    else if (on.suggestedPosts && !showSuggestions && textIn(texts, SELECT.suggestedPostLabels)) hide(article, 'suggested-post');
    else if (on.suggestedReels && !showSuggestions && textIn(texts, SELECT.suggestedReelLabels)) hide(article, 'suggested-reels');
    else if (on.ai && textIn(texts, SELECT.aiLabels)) hide(article, 'ai');
    else if (article.hasAttribute(HIDDEN_ATTR)) article.removeAttribute(HIDDEN_ATTR); // recycled for a normal post
    return article.hasAttribute(HIDDEN_ATTR);
  };

  /** Posts in or around the added roots. */
  const postsIn = (roots: readonly Element[]): Set<Element> => {
    const posts = new Set<Element>();
    for (const root of roots) {
      const owner = root.closest(SELECTORS.postContainer);
      if (owner) posts.add(owner);
      for (const post of Array.from(root.querySelectorAll(SELECTORS.postContainer))) posts.add(post);
    }
    return posts;
  };

  // ---- The end of the feed ----
  const onHome = () => ctx.nav.url.pathname === '/';
  /** Posts examined once, so a post seen again (recycled, re-rendered) does not count as new. */
  const counted = new WeakSet<Element>();
  let hiddenAtEnd = 0;
  let nudges = 0;
  let nudgeTimer: ReturnType<typeof setTimeout> | undefined;
  let quietTimer: ReturnType<typeof setTimeout> | undefined;
  let note: HTMLElement | null = null;

  const removeNote = () => {
    note?.remove();
    note = null;
  };
  const resetEnd = () => {
    hiddenAtEnd = 0;
    nudges = 0;
    scope.clearTimeout(nudgeTimer);
    scope.clearTimeout(quietTimer);
    nudgeTimer = quietTimer = undefined;
    removeNote();
  };
  scope.add(removeNote);

  const shownPosts = () => Array.from(doc.querySelectorAll(SELECTORS.postContainer)).filter((p) => !p.hasAttribute(HIDDEN_ATTR));
  /** The reader is near the end of what the feed shows. */
  const nearEnd = (): boolean => {
    const shown = shownPosts();
    const last = shown[shown.length - 1];
    if (!last) return true;
    return last.getBoundingClientRect().bottom < ctx.win.innerHeight * FEED_END.nearScreens;
  };

  const showNote = () => {
    if (note?.isConnected || values[CLEAN_FEED.endNote] === false || !onHome()) return;
    const posts = Array.from(doc.querySelectorAll(SELECTORS.postContainer));
    const first = posts[0];
    const last = posts[posts.length - 1];
    if (!first || !last) return;
    // After the list holding the posts, so Instagram's own list is left as it is.
    let list: Element | null = last.parentElement;
    while (list && !list.contains(first)) list = list.parentElement;
    if (!list || list === doc.body) return;
    note = doc.createElement('div');
    note.setAttribute('data-thegram', CLEAN_FEED.id);
    note.setAttribute('data-thegram-control', FEED_END_NOTE);
    note.setAttribute('role', 'status');
    const text = doc.createElement('p');
    text.textContent =
      hiddenAtEnd === 1
        ? 'Instagram has nothing new from accounts you follow. TheGram hid 1 suggested or sponsored post after this.'
        : `Instagram has nothing new from accounts you follow. TheGram hid ${hiddenAtEnd} suggested or sponsored posts after this.`;
    note.append(text);
    if (on.suggestedPosts || on.suggestedReels) {
      const button = doc.createElement('button');
      button.type = 'button';
      button.textContent = 'Show suggested posts';
      button.addEventListener('click', () => {
        showSuggestions = true;
        for (const element of Array.from(doc.querySelectorAll(`[${HIDDEN_ATTR}="suggested-post"], [${HIDDEN_ATTR}="suggested-reels"]`))) {
          element.removeAttribute(HIDDEN_ATTR);
        }
        resetEnd();
      });
      note.append(button);
    }
    list.after(note);
  };

  /**
   * After a quiet wait, explain the end of the feed, unless Instagram's spinner
   * says it is still fetching: then wait again, a bounded number of times. Live,
   * the note appeared during a slow fetch and vanished when posts arrived.
   */
  const waitQuiet = (waitsLeft: number = FEED_END.loaderWaits) => {
    scope.clearTimeout(quietTimer);
    quietTimer = scope.timeout(() => {
      quietTimer = undefined;
      if (!onHome() || hiddenAtEnd === 0 || !nearEnd()) return;
      if (waitsLeft > 0 && doc.querySelector(SELECT.feedLoader)) waitQuiet(waitsLeft - 1);
      else showNote();
    }, FEED_END.quietMs);
  };

  /** Tell Instagram the page scrolled, so it checks whether to load more; bounded. */
  const scheduleNudge = () => {
    if (nudgeTimer !== undefined) return;
    nudgeTimer = scope.timeout(() => {
      nudgeTimer = undefined;
      if (!onHome() || hiddenAtEnd === 0 || !nearEnd()) return;
      if (nudges >= FEED_END.maxNudges) {
        showNote();
        return;
      }
      nudges++;
      doc.dispatchEvent(new Event('scroll', { bubbles: true }));
      waitQuiet();
    }, FEED_END.nudgeDelayMs);
  };

  /** Count the posts that are new to the feed, after they were examined. */
  const trackEnd = (posts: Iterable<Element>) => {
    if (!onHome()) return;
    let hiddenNew = 0;
    let shownNew = 0;
    for (const post of posts) {
      if (counted.has(post)) continue;
      counted.add(post);
      if (post.hasAttribute(HIDDEN_ATTR)) hiddenNew++;
      else shownNew++;
    }
    if (shownNew > 0) resetEnd();
    if (hiddenNew === 0) return;
    hiddenAtEnd += hiddenNew;
    scope.clearTimeout(quietTimer);
    quietTimer = undefined;
    scheduleNudge();
  };
  scope.add(ctx.nav.subscribe(() => resetEnd()));

  /** Press Instagram's own "See post" button, only inside a cover that says "Sensitive content". */
  const openSensitiveCovers = (root: Element) => {
    for (const button of Array.from(root.querySelectorAll<HTMLElement>('button, [role="button"]'))) {
      if (opened.has(button) || button.closest('[data-thegram]')) continue;
      if (!(SELECT.sensitiveRevealTexts as readonly string[]).includes(button.textContent?.trim() ?? '')) continue;
      // Never look beyond the button's own post (the feed holds other posts' covers).
      const post = button.closest(SELECTORS.postContainer);
      let cover: Element | null = button.parentElement;
      let found = false;
      for (let depth = 0; cover && depth < SELECT.sensitiveMaxDepth && !found; depth++, cover = cover === post ? null : cover.parentElement) {
        if (!post && cover.querySelector(SELECTORS.postContainer)) break;
        found = Array.from(cover.querySelectorAll('span, div, h2, h3, p')).some(
          (el) => el.childElementCount === 0 && (SELECT.sensitiveLabels as readonly string[]).includes(el.textContent?.trim() ?? ''),
        );
      }
      if (!found) continue;
      opened.add(button);
      button.click();
    }
  };

  /** Before the page paints: only the posts, which must not be seen at full height first. */
  const processPosts = (roots: readonly Element[]) => {
    for (const post of postsIn(roots)) checkPost(post);
  };

  const process = (roots: readonly Element[]) => {
    if (checksPosts()) {
      const posts = postsIn(roots);
      // Again after the delay: a post's label may arrive after the post itself.
      for (const post of posts) checkPost(post);
      trackEnd(posts);
    }
    for (const root of roots) {

      if (on.suggestedReels && !showSuggestions) {
        // A row of suggested reels outside any post: the block under its heading that holds reel links.
        const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          if (!(SELECT.suggestedReelLabels as readonly string[]).includes(node.textContent?.trim() ?? '')) continue;
          const heading = node.parentElement;
          if (!heading || heading.closest(`${SELECTORS.postContainer}, [data-thegram]`)) continue;
          const block = reelsBlock(heading);
          if (block) hide(block, 'suggested-reels');
        }
      }

      if (on.suggestedAccounts) {
        const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
        for (let node = walker.nextNode(); node; node = walker.nextNode()) {
          const text = node.textContent?.trim() ?? '';
          if (!(SELECT.suggestedAccountsLabels as readonly string[]).includes(text)) continue;
          const heading = node.parentElement;
          if (!heading || heading.closest(SELECTORS.postContainer)) continue;
          const block = suggestionsBlock(heading);
          if (block) hide(block, 'suggested-accounts');
        }
      }
      if (on.metaAi) {
        for (const element of Array.from(root.querySelectorAll(SELECT.metaAi))) {
          hide(element.closest('a, button, [role="button"], [role="link"]') ?? element, 'meta-ai');
        }
      }
      if (on.threads) {
        for (const link of Array.from(root.querySelectorAll(SELECT.threadsLink))) hide(link, 'threads');
      }
      if (on.sensitive) openSensitiveCovers(root);
      if (on.lives) {
        // A live broadcast in the stories tray: an item carrying a whole-text "LIVE" badge.
        for (const item of Array.from(root.querySelectorAll(SELECT.trayItem))) {
          const badge = Array.from(item.querySelectorAll('span, div')).some(
            (el) => el.childElementCount === 0 && (SELECT.liveLabels as readonly string[]).includes(el.textContent?.trim() ?? ''),
          );
          if (badge) hide(item.closest('li') ?? item, 'live');
        }
      }
    }
  };

  if (checksPosts()) scope.add(dom.subscribe(processPosts, { immediate: true }));
  scope.add(dom.subscribe(process));
  if (doc.body) {
    // Posts already on the page are not new: the end-of-feed count starts with the next ones.
    for (const post of Array.from(doc.querySelectorAll(SELECTORS.postContainer))) counted.add(post);
    process([doc.body]);
  }
}

/** Reasons whose element can be an item of Instagram's feed list: hidden in place, with no height. */
export const IN_PLACE_REASONS: readonly HiddenReason[] = ['sponsored', 'suggested-post', 'suggested-reels', 'ai', 'suggested-accounts'];

/**
 * In place: the element keeps its position, so Instagram's measurements stay
 * right, and shows and takes nothing. `contain: strict` also clips content
 * positioned outside it. Small items (buttons, links, tray items) are simply
 * removed from the layout.
 */
const HIDDEN_STYLES = [
  `[${HIDDEN_ATTR}]{display:none!important}`,
  `${IN_PLACE_REASONS.map((reason) => `[${HIDDEN_ATTR}="${reason}"]`).join(',')}{display:block!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;border:0!important;overflow:hidden!important;visibility:hidden!important;contain:strict!important}`,
].join('\n');

export const cleanFeedModule: FeatureModule = {
  id: CLEAN_FEED.id,
  styles: `${HIDDEN_STYLES}\n${noteStyles(NOTE_SELECTOR)}\n${NOTE_SELECTOR}{max-width:470px;margin:16px auto}`,
  start: startCleanFeed,
};
