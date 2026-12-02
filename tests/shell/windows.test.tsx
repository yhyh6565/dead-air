import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { Shell, reset } from './helpers';

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  reset();
  useGame.getState().signIn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.useRealTimers(); });

const frames = () => [...document.querySelectorAll<HTMLElement>('[data-window]')].map((el) => el.dataset.window);
const open = (...ids: Parameters<ReturnType<typeof useDesktop.getState>['openWindow']>[0][]) => act(() => { ids.forEach((id) => useDesktop.getState().openWindow(id)); });

describe('windows', () => {
  it('DOM order is fixed whatever the open order; z-index follows the stack', () => {
    render(<Shell />);
    open('browser', 'chat', 'desk');
    expect(frames()).toEqual(['desk', 'chat', 'browser']);
    const z = (id: string) => Number(document.querySelector<HTMLElement>(`[data-window="${id}"]`)!.style.zIndex);
    expect(z('desk')).toBeGreaterThan(z('chat'));
    expect(z('chat')).toBeGreaterThan(z('browser'));
  });

  it('pressing or focusing a window raises it', () => {
    render(<Shell />);
    open('desk', 'chat', 'notes');
    fireEvent.pointerDown(document.querySelector('[data-window="desk"]')!);
    expect(useDesktop.getState().z.at(-1)).toBe('desk');
    act(() => screen.getByText('body-chat').focus());
    expect(useDesktop.getState().z.at(-1)).toBe('chat');
  });

  it('a window fully under another is inert', () => {
    reset(); // before sign-in the Browser (80 x 74) lies over the Mail window
    render(<Shell />);
    open('mail', 'browser');
    expect(document.querySelector('[data-window="mail"]')!.hasAttribute('inert')).toBe(true);
    expect(document.querySelector('[data-window="browser"]')!.hasAttribute('inert')).toBe(false);
  });

  it('has three round buttons: Close is a button, the other two are hidden spans', () => {
    render(<Shell />);
    open('notes');
    const f = document.querySelector('[data-window="notes"]')!;
    expect(f.querySelectorAll('button.wframe__close')).toHaveLength(1);
    expect(f.querySelectorAll('span.wframe__btn[aria-hidden="true"]')).toHaveLength(2);
    expect(f.getAttribute('aria-label')).toBe('Notes - No file.');
  });

  it('Escape closes a window and returns focus to its Dock icon; it never closes the Desk', () => {
    render(<Shell />);
    open('desk', 'notes');
    fireEvent.keyDown(screen.getByText('body-notes'), { key: 'Escape' });
    expect(useDesktop.getState().open).toEqual(['desk']);
    expect(document.activeElement).toBe(document.querySelector('[data-dock="notes"]'));
    fireEvent.keyDown(screen.getByText('body-desk'), { key: 'Escape' });
    expect(useDesktop.getState().open).toEqual(['desk']);
  });

  it('Close on the Desk answers "Not now." in a live region for 1.5 s', () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
    render(<Shell />);
    open('desk');
    const f = document.querySelector('[data-window="desk"]')!;
    const close = f.querySelector('.wframe__close')!;
    expect(close.getAttribute('aria-disabled')).toBe('true');
    fireEvent.click(close);
    const live = f.querySelector('[role="status"]')!;
    expect(live.textContent).toBe('Not now.');
    act(() => { vi.advanceTimersByTime(1600); });
    expect(live.textContent).toBe('');
  });

  it('Chat refuses to close from era 2 (exposure 2)', () => {
    render(<Shell />);
    open('desk', 'chat');
    act(() => useGame.setState({ exposure: 2 }));
    fireEvent.click(document.querySelector('[data-window="chat"] .wframe__close')!);
    expect(useDesktop.getState().open).toContain('chat');
    expect(document.querySelector('[data-window="chat"] [role="status"]')!.textContent).toBe('Not now.');
  });

  it('F6 and Shift+F6 cycle open windows in fixed order', () => {
    render(<Shell />);
    open('desk', 'chat', 'notes');
    document.querySelector<HTMLElement>('[data-window="desk"]')!.focus();
    fireEvent.keyDown(document, { key: 'F6' });
    return Promise.resolve().then(() => {
      expect(document.activeElement).toBe(document.querySelector('[data-window="chat"]'));
      fireEvent.keyDown(document, { key: 'F6', shiftKey: true });
      return Promise.resolve();
    }).then(() => expect(document.activeElement).toBe(document.querySelector('[data-window="desk"]')));
  });

  it('below the small-screen width only the Desk shows, with the note', () => {
    window.matchMedia = ((q: string) => ({ matches: q.includes('max-width'), addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    render(<Shell />);
    open('desk', 'chat');
    expect(frames()).toEqual(['desk']);
    expect(screen.getByText('This shift is best on a desktop.')).toBeTruthy();
    // @ts-expect-error restore jsdom default
    delete window.matchMedia;
  });
});
