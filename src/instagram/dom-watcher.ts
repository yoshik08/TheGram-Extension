/**
 * One shared MutationObserver for all features. See ARCHITECTURE.md.
 * - Observes only while at least one subscriber exists.
 * - Batches added elements and delivers only their top-most members.
 * - Ignores nodes TheGram injected.
 * - Bounds the pending set; on overflow it delivers the body once instead.
 * - Immediate subscribers get each observer callback's added elements at once,
 *   before the page paints, for changes that must not be seen half-done (a
 *   post shown at full height and then hidden makes the feed jump). They must
 *   stay cheap: they run on every callback, unbatched.
 */
export type DomListener = (addedRoots: readonly Element[]) => void;

export interface SubscribeOptions {
  /** Deliver in the observer callback itself, before the next paint, instead of batched after the delay. */
  immediate?: boolean;
}

export interface DomWatcherOptions {
  delayMs?: number;
  maxPending?: number;
  onError?: (error: unknown) => void;
}

const THEGRAM_ATTR = 'data-thegram';

export class DomWatcher {
  readonly #doc: Document;
  readonly #delayMs: number;
  readonly #maxPending: number;
  readonly #onError: (error: unknown) => void;
  #observer: MutationObserver | null = null;
  #listeners = new Set<DomListener>();
  #immediate = new Set<DomListener>();
  #pending = new Set<Element>();
  #overflow = false;
  #timer: ReturnType<typeof setTimeout> | undefined;

  constructor(doc: Document, options: DomWatcherOptions = {}) {
    this.#doc = doc;
    this.#delayMs = options.delayMs ?? 60;
    this.#maxPending = options.maxPending ?? 400;
    this.#onError = options.onError ?? (() => undefined);
  }

  get observing(): boolean {
    return this.#observer !== null;
  }

  get subscriberCount(): number {
    return this.#listeners.size + this.#immediate.size;
  }

  subscribe(listener: DomListener, options: SubscribeOptions = {}): () => void {
    const set = options.immediate ? this.#immediate : this.#listeners;
    // A wrapper, so the same function may be subscribed both ways.
    const entry: DomListener = (roots) => listener(roots);
    set.add(entry);
    if (!this.#observer) this.#connect();
    return () => {
      set.delete(entry);
      if (this.subscriberCount === 0) this.#disconnect();
    };
  }

  /** Deliver pending mutations now. Also used by tests. */
  flushNow(): void {
    if (this.#observer) this.#handle(this.#observer.takeRecords());
    this.#flush();
  }

  #connect(): void {
    const view = this.#doc.defaultView;
    const Observer = view?.MutationObserver ?? globalThis.MutationObserver;
    const root = this.#doc.body ?? this.#doc.documentElement;
    this.#observer = new Observer((records) => this.#handle(records));
    this.#observer.observe(root, { childList: true, subtree: true });
  }

  #disconnect(): void {
    this.#observer?.disconnect();
    this.#observer = null;
    if (this.#timer !== undefined) clearTimeout(this.#timer);
    this.#timer = undefined;
    this.#pending.clear();
    this.#overflow = false;
  }

  #handle(records: readonly MutationRecord[]): void {
    if (records.length === 0) return;
    const now = this.#immediate.size > 0 ? new Set<Element>() : null;
    for (const record of records) {
      for (const node of Array.from(record.addedNodes)) {
        if (node.nodeType !== 1) continue;
        const element = node as Element;
        if (element.hasAttribute(THEGRAM_ATTR)) continue;
        now?.add(element);
        if (this.#overflow) continue;
        this.#pending.add(element);
        if (this.#pending.size > this.#maxPending) {
          this.#pending.clear();
          this.#overflow = true;
        }
      }
    }
    // A burst too large to sort out cheaply is left to the batched listeners.
    if (now && now.size > 0 && now.size <= this.#maxPending) this.#deliver(this.#immediate, topMost(now));
    if (this.#listeners.size === 0) {
      this.#pending.clear();
      this.#overflow = false;
      return;
    }
    if (this.#timer === undefined && (this.#pending.size > 0 || this.#overflow)) {
      this.#timer = setTimeout(() => {
        this.#timer = undefined;
        this.#flush();
      }, this.#delayMs);
    }
  }

  #flush(): void {
    if (this.#timer !== undefined) {
      clearTimeout(this.#timer);
      this.#timer = undefined;
    }
    let roots: Element[];
    if (this.#overflow) {
      const body = this.#doc.body;
      roots = body ? [body] : [];
    } else {
      roots = topMost(this.#pending);
    }
    this.#pending.clear();
    this.#overflow = false;
    if (roots.length === 0) return;
    this.#deliver(this.#listeners, roots);
  }

  #deliver(set: Set<DomListener>, roots: readonly Element[]): void {
    if (roots.length === 0) return;
    for (const listener of Array.from(set)) {
      // An earlier listener may have stopped a feature during this flush; its listener must not run.
      if (!set.has(listener)) continue;
      try {
        listener(roots);
      } catch (error) {
        this.#onError(error);
      }
    }
  }
}

/** Connected elements from the set that have no ancestor in the set. */
function topMost(set: ReadonlySet<Element>): Element[] {
  const result: Element[] = [];
  for (const element of set) {
    if (!element.isConnected) continue;
    let parent = element.parentElement;
    let covered = false;
    while (parent) {
      if (set.has(parent)) {
        covered = true;
        break;
      }
      parent = parent.parentElement;
    }
    if (!covered) result.push(element);
  }
  return result;
}
