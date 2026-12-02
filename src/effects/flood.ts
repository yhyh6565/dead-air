// v6 M2: hidden-line screen flood. Works on a clone of the desk DOM laid over the page, so React's own DOM is never touched
// and nothing can fall out of sync. No React state per character.
import { FLOOD_FIRST_MS, FLOOD_GUARD_MS, FLOOD_HOLD_MS, FLOOD_LATER_MS, FLOOD_REDUCED_HOLD_MS } from '../data/timings';
import { cycleChars } from '../state/rules';

const SKIP = '.sr-only, .reveal-line__hidden, script, style, [hidden]';

/** Replace the first `limit` non-space characters of `orig` with the cycle, starting at cycle position `start`. Spaces stay. */
export function floodString(orig: string, hidden: string, start: number, limit = Infinity): string {
  const want = Math.min(limit, orig.replace(/\s/g, '').length);
  const fill = cycleChars(hidden, start, want);
  let j = 0;
  let out = '';
  for (const ch of orig) out += /\s/.test(ch) || j >= fill.length ? ch : fill[j++];
  return out;
}

/** Most text nodes the clone may hold. Over it, only the top three windows are cloned (design v7 section 16). */
export const FLOOD_NODE_CAP = 2_500;
const FLOOD_WINDOWS_KEPT = 3;

const countText = (root: Element) => {
  let n = 0;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) n++;
  return n;
};

/** Clone the whole desktop (menu bar, Dock, every window, with inner scroll positions) before the action that changes it runs. */
export function captureDesk(): HTMLElement | null {
  const root = document.querySelector<HTMLElement>('[data-desktop]');
  if (!root) return null;
  const copy = root.cloneNode(true) as HTMLElement;
  const from = root.querySelectorAll<HTMLElement>('*');
  const to = copy.querySelectorAll<HTMLElement>('*');
  from.forEach((el, i) => {
    if (el.scrollTop > 0 && to[i]) to[i]!.scrollTop = el.scrollTop;
  });
  // Banners are not flooded, and nothing in the clone may be inert: the overlay must catch every press.
  copy.querySelectorAll('[data-banner-layer]').forEach((el) => el.remove());
  copy.querySelectorAll('[inert]').forEach((el) => el.removeAttribute('inert'));
  if (countText(copy) > FLOOD_NODE_CAP) {
    const frames = [...copy.querySelectorAll<HTMLElement>('[data-window]')].sort((a, b) => Number(b.style.zIndex) - Number(a.style.zIndex));
    frames.slice(FLOOD_WINDOWS_KEPT).forEach((el) => el.remove());
  }
  return copy;
}

const reducedNow = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Lay the clone over the page and flood its text. Calls onDone exactly once, when the overlay is gone and input is free.
 * Returns a cancel function (also releases). `first` picks the longer fill.
 */
export function playFlood(snap: HTMLElement, hidden: string, opts: { first: boolean; onDone: () => void }): () => void {
  const reduced = reducedNow();
  const fillMs = reduced ? 0 : opts.first ? FLOOD_FIRST_MS : FLOOD_LATER_MS;
  const holdMs = reduced ? FLOOD_REDUCED_HOLD_MS : FLOOD_HOLD_MS;

  const overlay = document.createElement('div');
  overlay.className = 'flood-overlay';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.dataset.flood = 'true';
  // No inert: an inert overlay is skipped by hit-testing and clicks would reach the real desk.
  snap.querySelectorAll('[id]').forEach((el) => el.removeAttribute('id')); // no duplicate ids
  overlay.appendChild(snap);
  document.body.appendChild(overlay);

  const live = document.createElement('div');
  live.className = 'sr-only';
  live.setAttribute('role', 'status');
  live.setAttribute('aria-live', 'polite');
  document.body.appendChild(live);
  const say = setTimeout(() => { live.textContent = hidden; }, 50);

  const swallow = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  window.addEventListener('keydown', swallow, true);
  window.addEventListener('keypress', swallow, true);
  window.addEventListener('keyup', swallow, true);

  // Text nodes in reading (document) order.
  const items: { node: Text; orig: string; start: number; count: number; done: boolean }[] = [];
  let total = 0;
  const walker = document.createTreeWalker(snap, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const t = n as Text;
    if (!/\S/.test(t.data) || t.parentElement?.closest(SKIP)) continue;
    const count = t.data.replace(/\s/g, '').length;
    items.push({ node: t, orig: t.data, start: total, count, done: false });
    total += count;
  }

  let cursor = 0;
  const render = (k: number) => {
    while (cursor < items.length) {
      const it = items[cursor]!;
      if (k >= it.start + it.count) {
        if (!it.done) it.node.data = floodString(it.orig, hidden, it.start);
        it.done = true;
        cursor++;
      } else {
        if (k > it.start) it.node.data = floodString(it.orig, hidden, it.start, k - it.start);
        break;
      }
    }
  };

  let frame = 0;
  let ended = false;
  const timers: ReturnType<typeof setTimeout>[] = [say];
  const end = () => {
    if (ended) return;
    ended = true;
    cancelAnimationFrame(frame);
    timers.forEach(clearTimeout);
    window.removeEventListener('keydown', swallow, true);
    window.removeEventListener('keypress', swallow, true);
    window.removeEventListener('keyup', swallow, true);
    overlay.remove();
    live.remove();
    opts.onDone();
  };

  if (fillMs === 0) {
    render(total);
  } else {
    const t0 = performance.now();
    const loop = (now: number) => {
      const p = Math.min(1, (now - t0) / fillMs);
      render(Math.floor(p * total));
      if (p < 1 && !ended) frame = requestAnimationFrame(loop);
      else render(total);
    };
    frame = requestAnimationFrame(loop);
  }
  timers.push(setTimeout(end, fillMs + holdMs));
  timers.push(setTimeout(end, fillMs + holdMs + FLOOD_GUARD_MS)); // guard: the lock always releases
  return end;
}
