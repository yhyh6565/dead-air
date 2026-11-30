import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Inbox } from '../../src/desk/Inbox';
import { getScrollBackAttempts, resetScrollBackAttempts } from '../../src/desk/scrollBack';
import { useGame } from '../../src/state/store';

let frames: Array<(t: number) => void> = [];
const runFrame = (t: number) => {
  const f = frames;
  frames = [];
  act(() => f.forEach((cb) => cb(t)));
};

function mockMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({
    matches: reduce && q.includes('reduce'),
    media: q,
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
}

beforeEach(() => {
  frames = [];
  vi.stubGlobal('requestAnimationFrame', (cb: (t: number) => void) => {
    frames.push(cb);
    return frames.length;
  });
  vi.stubGlobal('cancelAnimationFrame', () => {});
  mockMotion(false);
  resetScrollBackAttempts();
  useGame.getState().newShift();
  useGame.getState().signIn();
  useGame.getState().jumpTo(2, 0);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('on-air inbox', () => {
  it('wheel-up is prevented and counted', () => {
    const { container } = render(<Inbox />);
    const view = container.querySelector('.desk-inbox__view')!;
    const ev = new WheelEvent('wheel', { deltaY: -40, cancelable: true, bubbles: true });
    view.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(getScrollBackAttempts()).toBe(1);
    fireEvent.keyDown(view, { key: 'PageUp' });
    expect(getScrollBackAttempts()).toBe(2);
  });

  it('drifts through a CSS variable', () => {
    const { container } = render(<Inbox />);
    const view = container.querySelector<HTMLElement>('.desk-inbox__view')!;
    for (let t = 0; t <= 1000; t += 250) runFrame(t);
    expect(view.style.getPropertyValue('--inbox-offset')).toBe('8px');
  });

  it('writes no drift variable with reduced motion', () => {
    mockMotion(true);
    const { container } = render(<Inbox />);
    const view = container.querySelector<HTMLElement>('.desk-inbox__view')!;
    runFrame(0);
    runFrame(1000);
    expect(view.style.getPropertyValue('--inbox-offset')).toBe('');
    expect(frames.length).toBe(0);
  });

  it('does not re-render or touch the store per frame', () => {
    let writes = 0;
    const unsub = useGame.subscribe(() => {
      writes += 1;
    });
    const { container } = render(<Inbox />);
    const strip = (s: string) => s.replace(/ ?style="[^"]*"/g, '');
    const before = strip(container.innerHTML);
    for (let t = 0; t <= 600; t += 16) runFrame(t);
    expect(writes).toBe(0);
    expect(strip(container.innerHTML)).toBe(before);
    unsub();
  });

  it('resets the drift offset when the top letter is cleared', () => {
    const { container } = render(<Inbox />);
    const view = container.querySelector<HTMLElement>('.desk-inbox__view')!;
    for (let t = 0; t <= 4000; t += 250) runFrame(t);
    expect(parseFloat(view.style.getPropertyValue('--inbox-offset'))).toBeGreaterThan(0);
    act(() => useGame.setState({ inbox: useGame.getState().inbox.slice(1) }));
    expect(view.style.getPropertyValue('--inbox-offset')).toBe('-64px');
  });
});
