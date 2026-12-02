import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { Dock } from '../../src/shell/Dock';
import { WINDOW_MOTION, IGNORE_EVERY, resetPresses } from '../../src/shell/motion';
import { Shell, reset } from './helpers';

const reduced = (on: boolean) => {
  // Only the reduced-motion query matches; the small-screen query must not.
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduced-motion'), addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
};
const frame = (id: string) => document.querySelector<HTMLElement>(`[data-window="${id}"]`);
const open = (...ids: Parameters<ReturnType<typeof useDesktop.getState>['openWindow']>[0][]) => act(() => { ids.forEach((id) => useDesktop.getState().openWindow(id)); });
const closeNotes = () => act(() => { useDesktop.getState().closeWindow('notes', useGame.getState().exposure >= 3 ? 3 : 0); });
const setEra = (exposure: number) => act(() => useGame.setState({ exposure }));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  reduced(false);
  reset();
  resetPresses();
  useGame.getState().signIn();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); delete (window as { matchMedia?: unknown }).matchMedia; });

describe('window open and close motion', () => {
  it.each([[0, 'open'], [1, 'open'], [2, 'open'], [3, 'open']])('era %s: a window that opens carries data-motion="open" and the root carries data-era', (exposure) => {
    setEra(exposure);
    const { container } = render(<Shell />);
    open('desk');
    open('notes');
    expect(container.querySelector<HTMLElement>('[data-desktop]')!.dataset.era).toBe(String(exposure));
    expect(frame('notes')!.dataset.motion).toBe('open');
    const m = WINDOW_MOTION[exposure as 0 | 1 | 2 | 3];
    act(() => { vi.advanceTimersByTime(m.openDelay + m.open + 50); });
    expect(frame('notes')!.dataset.motion).toBeUndefined();
  });

  it('era 0: a closed window stays mounted as "close", inert and hidden from readers, then goes', () => {
    render(<Shell />);
    open('desk', 'notes');
    act(() => { vi.advanceTimersByTime(500); });
    closeNotes();
    expect(useDesktop.getState().open).not.toContain('notes');
    const f = frame('notes')!;
    expect(f.dataset.motion).toBe('close');
    expect(f.hasAttribute('inert')).toBe(true);
    expect(f.getAttribute('aria-hidden')).toBe('true');
    act(() => { vi.advanceTimersByTime(WINDOW_MOTION[0].close + 50); });
    expect(frame('notes')).toBeNull();
  });

  it('era 1: closing is instant', () => {
    setEra(1);
    render(<Shell />);
    open('desk', 'notes');
    closeNotes();
    expect(frame('notes')).toBeNull();
  });

  it('era 3: the open waits for the delay before it ends', () => {
    setEra(3);
    render(<Shell />);
    open('desk', 'notes');
    act(() => { vi.advanceTimersByTime(WINDOW_MOTION[3].openDelay); });
    expect(frame('notes')!.dataset.motion).toBe('open');
    expect(frame('notes')!.style.getPropertyValue('--mo-delay')).toBe('250ms');
  });

  it('reopening during the close brings it back without the close state', () => {
    render(<Shell />);
    open('desk', 'notes');
    closeNotes();
    open('notes');
    expect(frame('notes')!.dataset.motion).toBe('open');
    expect(frame('notes')!.hasAttribute('inert')).toBe(false);
  });

  it.each([0, 1, 2, 3])('reduced motion, era %s: opens and closes at once with no motion attribute', (exposure) => {
    reduced(true);
    setEra(exposure);
    render(<Shell />);
    open('desk', 'notes');
    expect(frame('notes')!.dataset.motion).toBeUndefined();
    closeNotes();
    expect(frame('notes')).toBeNull();
  });

  it('Escape still closes and returns focus to the Dock icon while the close plays', () => {
    render(<Shell />);
    open('desk', 'notes');
    act(() => { vi.advanceTimersByTime(500); });
    fireEvent.keyDown(frame('notes')!.querySelector('button')!, { key: 'Escape' });
    expect(document.activeElement).toBe(document.querySelector('[data-dock="notes"]'));
  });
});

describe('Dock press', () => {
  const press = (id: string) => fireEvent.click(document.querySelector(`[data-dock="${id}"]`)!);

  it('era 0 and 1 and 2 mark the pressed item; no press is ignored', () => {
    for (const exposure of [0, 1, 2]) {
      setEra(exposure);
      const { unmount } = render(<Dock />);
      press('files');
      expect(document.querySelector('[data-dock="files"]')!.getAttribute('data-press')).toBe('true');
      unmount();
    }
  });

  it('era 3: every 5th press of Mail, Browser, Notes, Files or Trash does nothing; the next one works', () => {
    setEra(3);
    render(<Dock />);
    const results: boolean[] = [];
    for (let i = 0; i < IGNORE_EVERY; i++) {
      act(() => { useDesktop.setState({ open: [], z: [] }); });
      press('files');
      results.push(useDesktop.getState().open.includes('files'));
    }
    expect(results).toEqual([true, true, true, true, false]);
    press('files');
    expect(useDesktop.getState().open).toContain('files');
  });

  it('era 3: Desk and Chat presses are never ignored and do not count', () => {
    setEra(3);
    render(<Dock />);
    for (let i = 0; i < 12; i++) {
      act(() => { useDesktop.setState({ open: [], z: [] }); });
      press(i % 2 ? 'desk' : 'chat');
      expect(useDesktop.getState().open).toHaveLength(1);
    }
    // the 5th counted press is still the 5th: four Files presses work, the fifth does not
    const seen: boolean[] = [];
    for (let i = 0; i < 5; i++) { act(() => { useDesktop.setState({ open: [], z: [] }); }); press('files'); seen.push(useDesktop.getState().open.includes('files')); }
    expect(seen).toEqual([true, true, true, true, false]);
  });

  it('era 3: a press during a flood lock is never ignored and does not count', () => {
    setEra(3);
    render(<Dock />);
    act(() => useGame.setState({ locked: true }));
    for (let i = 0; i < 6; i++) { act(() => { useDesktop.setState({ open: [], z: [] }); }); press('files'); expect(useDesktop.getState().open).toContain('files'); }
    act(() => useGame.setState({ locked: false }));
    const seen: boolean[] = [];
    for (let i = 0; i < 5; i++) { act(() => { useDesktop.setState({ open: [], z: [] }); }); press('files'); seen.push(useDesktop.getState().open.includes('files')); }
    expect(seen).toEqual([true, true, true, true, false]);
  });

  it('era 3 under reduced motion: no press is ignored', () => {
    reduced(true);
    setEra(3);
    render(<Dock />);
    for (let i = 0; i < 12; i++) { act(() => { useDesktop.setState({ open: [], z: [] }); }); press('files'); expect(useDesktop.getState().open).toContain('files'); }
    expect(document.querySelector('[data-press]')).toBeNull();
  });
});
