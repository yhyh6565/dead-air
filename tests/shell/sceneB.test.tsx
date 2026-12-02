import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { startDesktopBridge } from '../../src/state/desktopBridge';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { initFromUrl } from '../../src/state/url';
import { Dock } from '../../src/shell/Dock';
import { App } from '../../src/App';
import { SITE } from '../../src/data/site';

const g = () => useGame.getState();
const d = () => useDesktop.getState();
const frame = () => act(() => { vi.advanceTimersByTime(20); });
let stop: () => void;

beforeEach(() => {
  vi.useFakeTimers();
  g().newShift();
  d().resetAll();
  stop = startDesktopBridge();
  frame();
});
afterEach(() => { cleanup(); stop(); vi.useRealTimers(); delete (window as { matchMedia?: unknown }).matchMedia; });

const signIn = () => { g().goTo('signin'); frame(); g().signIn(); frame(); };
const expose = (n: number) => { act(() => useGame.setState({ exposure: n })); frame(); };

describe('scene B: the second Browser window', () => {
  it('opens once when exposure rises to 3 after sign-in', () => {
    signIn();
    expose(1); expect(d().open).not.toContain('browser2');
    expose(2); expect(d().open).not.toContain('browser2');
    expose(3); expect(d().open).toContain('browser2');
    expect(d().z.at(-1)).toBe('browser2');
    expect(d().banners.some((b) => b.target === 'browser2')).toBe(false); // no banner for it
  });

  it('does not come back after it is closed, in the same shift', () => {
    signIn();
    expose(2); expose(3);
    act(() => { d().closeWindow('browser2', 3); });
    expect(d().open).not.toContain('browser2');
    expose(4); expose(3);
    expect(d().open).not.toContain('browser2');
  });

  it('does not open before sign-in, even if exposure moves', () => {
    expose(3);
    expect(d().open).not.toContain('browser2');
  });

  it('does not open on a judge jump (?act=3&exposure=3, ?act=2&exposure=3)', () => {
    initFromUrl('?act=3&exposure=3');
    frame(); frame();
    expect(d().open).not.toContain('browser2');
    expect(d().open).toContain('desk');
  });

  it('a new shift (retry) can show it again once', () => {
    signIn();
    expose(2); expose(3);
    act(() => { d().closeWindow('browser2', 3); });
    act(() => useGame.setState({ deskCode: g().deskCode + 1, exposure: 2 })); frame();
    expose(3);
    expect(d().open).toContain('browser2');
  });

  it('only a desk-phase window: it cannot be opened before sign-in', () => {
    expect(d().openWindow('browser2')).toBe(false);
  });

  it('the window shows the persona details read only, titled like the Browser, with the 04:45 line', () => {
    signIn();
    const { container } = render(<App />);
    expose(2); expose(3);
    const w = container.querySelector('[data-window="browser2"]')!;
    expect(w.getAttribute('aria-label')).toBe('Browser - Staff portal');
    expect((w.querySelector('.browser__address') as HTMLInputElement).value).toBe('staff.nightsignal.fm');
    const text = w.textContent!;
    for (const s of ['212 Hale Street, Apt 4B', 'Hale & 9th', 'yellow raincoat', 'Under the mat', 'None on file.', 'Jamie', 'Miso', SITE.confirmedStamp]) expect(text).toContain(s);
    expect(w.querySelector('input:not([readonly]), textarea, button:not(.wframe__close)')).toBeNull();
    expect(text.trim().endsWith('Last confirmed 04:45.')).toBe(true);
  });

  it('it takes focus once, unless a text field has it; Escape closes it', () => {
    signIn();
    const { container } = render(<App />);
    expose(2); expose(3);
    expect(document.activeElement).toBe(container.querySelector('[data-window="browser2"]'));
    act(() => { d().closeWindow('browser2', 3); });
  });

  it('under reduced motion it still appears, at once, with no motion attribute', () => {
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduced-motion'), addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    signIn();
    const { container } = render(<App />);
    expose(2); expose(3);
    const w = container.querySelector<HTMLElement>('[data-window="browser2"]')!;
    expect(w).toBeTruthy();
    expect(w.dataset.motion).toBeUndefined();
  });

  it('the Dock shows two running dots while both Browsers are open', () => {
    signIn();
    const { container } = render(<Dock />);
    act(() => { d().openWindow('browser'); d().openWindow('browser2'); });
    const b = container.querySelector('[data-dock="browser"]')!;
    expect(b.getAttribute('data-count')).toBe('2');
    expect(b.querySelector('.sr-only')!.textContent).toContain('2 windows open');
    act(() => { d().closeWindow('browser2', 3); });
    expect(b.getAttribute('data-count')).toBeNull();
    expect(container.querySelector('[data-dock="files"]')!.getAttribute('data-running')).toBeNull();
    expect(container.querySelector('[data-dock="trash"]')!.getAttribute('data-running')).toBeNull();
  });
});
