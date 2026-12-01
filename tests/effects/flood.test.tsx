import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { captureDesk, playFlood } from '../../src/effects/flood';
import { FLOOD_FIRST_MS, FLOOD_GUARD_MS, FLOOD_HOLD_MS, FLOOD_LATER_MS, FLOOD_REDUCED_HOLD_MS } from '../../src/data/timings';

const HIDDEN = 'I was not asleep. I watched it ring.';
const SRC = HIDDEN.replace(/\s+/g, '');

function mockReduced(matches: boolean) {
  window.matchMedia = (() => ({ matches, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}
const overlay = () => document.querySelector<HTMLElement>('.flood-overlay');
const html = () => document.body.innerHTML;

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance', 'Date'] });
  mockReduced(false);
  document.body.innerHTML = `
    <div data-surface="desk" id="root">
      <header>Night desk <span class="sr-only">screen only</span></header>
      <ul><li>Letter one</li><li>Letter two</li></ul>
      <aside><div id="chat">Dana Hello there</div></aside>
    </div>`;
});
afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('flood overlay', () => {
  it('leaves the real DOM alone, fills in reading order, then restores exactly', () => {
    const before = html();
    const snap = captureDesk()!;
    const done = vi.fn();
    playFlood(snap, HIDDEN, { first: true, onDone: done });
    expect(overlay()).not.toBeNull();
    expect(document.getElementById('root')!.outerHTML).toBe(before.slice(before.indexOf('<div data-surface'))); // real desk untouched
    vi.advanceTimersByTime(FLOOD_FIRST_MS + 50);
    const text = overlay()!.textContent!.replace(/\s+/g, '');
    const visible = text.replace('screenonly', ''); // sr-only text is not flooded
    expect(visible.startsWith(SRC.slice(0, 20))).toBe(true);
    // every non-space visible character is from the cycle
    const flat = overlay()!.textContent!.replace('screen only', '').replace(/\s+/g, '');
    for (let i = 0; i < flat.length; i++) expect(flat[i]).toBe(SRC[i % SRC.length]);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(FLOOD_HOLD_MS + 10);
    expect(done).toHaveBeenCalledTimes(1);
    expect(overlay()).toBeNull();
    expect(html()).toBe(before);
  });

  it('the overlay is not inert, so it catches pointer events instead of the desk', () => {
    const cancel = playFlood(captureDesk()!, HIDDEN, { first: true, onDone: () => {} });
    expect(overlay()!.hasAttribute('inert')).toBe(false);
    expect(overlay()!.getAttribute('aria-hidden')).toBe('true');
    expect(overlay()!.querySelector('[inert]')).toBeNull();
    cancel();
  });

  it('a later flood is faster; keys are swallowed while it runs; a live line carries the text', () => {
    const snap = captureDesk()!;
    playFlood(snap, HIDDEN, { first: false, onDone: () => {} });
    const key = new KeyboardEvent('keydown', { key: 'a', cancelable: true, bubbles: true });
    const seen = vi.fn();
    document.addEventListener('keydown', seen);
    document.body.dispatchEvent(key);
    expect(key.defaultPrevented).toBe(true);
    expect(seen).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(document.querySelector('[role="status"]')?.textContent).toBe(HIDDEN);
    vi.advanceTimersByTime(FLOOD_LATER_MS);
    expect(overlay()!.textContent).not.toMatch(/Letter/);
    vi.advanceTimersByTime(FLOOD_HOLD_MS + 10);
    expect(document.querySelector('[role="status"]')).toBeNull();
    document.removeEventListener('keydown', seen);
    const free = new KeyboardEvent('keydown', { key: 'a', cancelable: true });
    document.body.dispatchEvent(free);
    expect(free.defaultPrevented).toBe(false);
  });

  it('reduced motion: the whole screen swaps at once, holds 2 s, restores', () => {
    mockReduced(true);
    const done = vi.fn();
    playFlood(captureDesk()!, HIDDEN, { first: true, onDone: done });
    expect(overlay()!.textContent).not.toMatch(/Letter/);
    vi.advanceTimersByTime(FLOOD_REDUCED_HOLD_MS - 10);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(20);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('the lock always releases, once, even if cancelled early', () => {
    const done = vi.fn();
    const cancel = playFlood(captureDesk()!, HIDDEN, { first: true, onDone: done });
    cancel();
    cancel();
    vi.advanceTimersByTime(FLOOD_FIRST_MS + FLOOD_HOLD_MS + FLOOD_GUARD_MS + 100);
    expect(done).toHaveBeenCalledTimes(1);
    expect(overlay()).toBeNull();
  });
});
