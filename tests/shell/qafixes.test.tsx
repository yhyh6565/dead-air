import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { App } from '../../src/App';
import { Desk } from '../../src/desk/Desk';
import { MenuBar } from '../../src/shell/MenuBar';
import { EndingScreen } from '../../src/endings/EndingScreen';
import { TeamPage } from '../../src/apps/TeamPage';
import { startDesktopBridge } from '../../src/state/desktopBridge';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { initFromUrl } from '../../src/state/url';
import { LAYOUT } from '../../src/shell/layout';
import { readFileSync } from './eraCss';
import { reset } from './helpers';

const g = () => useGame.getState();
const tick = (ms = 20) => act(() => { vi.advanceTimersByTime(ms); });

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  reset();
});
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('scene B layout', () => {
  it.each(['pre', 'shift'] as const)('%s: the second Browser never touches the Desk window, where the letter is read', (set) => {
    const d = LAYOUT[set].desk;
    const b = LAYOUT[set].browser2;
    expect(b.x).toBeGreaterThanOrEqual(d.x + d.w);
    expect(b.x + b.w).toBeLessThanOrEqual(100);
    expect(b.y + b.h).toBeLessThanOrEqual(100);
  });
});

describe('focus after Approve and Reject', () => {
  const selectFirst = () => {
    const rows = document.querySelectorAll<HTMLElement>('.desk-row');
    fireEvent.click(rows[0]!);
  };

  it('Reject moves focus to the next inbox row, not the page', () => {
    g().signIn();
    render(<Desk />);
    selectFirst();
    const reject = screen.getByRole('button', { name: 'Reject' });
    reject.focus();
    fireEvent.click(reject);
    tick();
    expect(document.activeElement).not.toBe(document.body);
    expect((document.activeElement as HTMLElement).classList.contains('desk-row')).toBe(true);
  });

  it('with the inbox empty, focus goes to the letter view', () => {
    g().signIn();
    render(<Desk />);
    selectFirst();
    act(() => useGame.setState({ inbox: [g().selected!] }));
    const reject = screen.getByRole('button', { name: 'Reject' });
    reject.focus();
    fireEvent.click(reject);
    act(() => useGame.setState({ inbox: [] }));
    tick();
    expect((document.activeElement as HTMLElement).classList.contains('desk-letter')).toBe(true);
  });
});

describe('?press=1 focus', () => {
  it('the Desk window takes focus once when it opens, and not again after focus moves', () => {
    vi.unstubAllGlobals(); // the bridge runs on the fake animation frame
    const stop = startDesktopBridge();
    initFromUrl('?press=1');
    render(<App />);
    tick(100);
    const desk = document.querySelector('[data-window="desk"]');
    expect(desk).toBeTruthy();
    expect(document.activeElement).toBe(desk);
    (document.querySelector('[data-window="chat"]') as HTMLElement).focus();
    act(() => { useDesktop.getState().closeWindow('chat', 0); });
    tick(100);
    expect(document.activeElement).not.toBe(document.querySelector('[data-window="desk"]'));
    stop();
  });
});

describe('menu bar at an ending', () => {
  it('ON AIR is off, no listener count, no mic meter, and the clock reads 04:45 (the end of the shift)', () => {
    g().signIn();
    act(() => g().jumpTo(2, 0));
    const { container } = render(<MenuBar />);
    expect(container.querySelector('.menubar__onair')!.getAttribute('data-lit')).toBe('true');
    expect(screen.getByTestId('listeners')).toBeTruthy();
    expect(screen.getByTestId('vu')).toBeTruthy();
    act(() => useGame.setState({ phase: 'ending', ending: 'deadair', clock: 211 }));
    expect(container.querySelector('.menubar__onair')!.getAttribute('data-lit')).toBe('false');
    expect(container.querySelector('.menubar__onair')!.textContent).toMatch(/ON AIR: off/);
    expect(screen.queryByTestId('listeners')).toBeNull();
    expect(screen.queryByTestId('vu')).toBeNull();
    expect(screen.getByTestId('menu-clock').textContent).toBe('Thu 04:45');
  });
});

describe('Team page: one status for this desk', () => {
  const row = (c: HTMLElement) => [...c.querySelectorAll('tbody tr')].at(-1)!.querySelector('td:nth-child(3)')!;

  it('during the shift: On shift and not Missing', () => {
    g().signIn();
    const { container } = render(<TeamPage />);
    expect(row(container).textContent).toBe('On shift');
  });

  it('at the Missing ending: Missing and not On shift', () => {
    g().signIn();
    const { container } = render(<TeamPage ending />);
    expect(row(container).textContent).toBe('Missing');
  });
});

describe('Missing ending: the action is in view and has focus', () => {
  it('"ND-08 sign in" sits in the sticky footer and takes focus when the Team page shows', () => {
    g().signIn();
    act(() => useGame.setState({ phase: 'ending', ending: 'missing' }));
    const { container } = render(<EndingScreen />);
    act(() => { vi.advanceTimersByTime(60_000); });
    const btn = screen.getByRole('button', { name: /ND-08/ });
    expect(btn.closest('.end-footer')).toBeTruthy();
    expect(document.activeElement).toBe(btn);
    expect(container.querySelector('.end-footer')).toBeTruthy();
  });

  it('the footer sticks to the bottom of the Browser scroll area', () => {
    const css = readFileSync('src/endings/endings.css');
    expect(css).toMatch(/\.end-footer\s*\{[^}]*position:\s*sticky;[^}]*bottom:\s*0/);
  });

  it('Home and Dead Air show no Missing status for this desk', () => {
    for (const ending of ['home', 'deadair'] as const) {
      act(() => useGame.setState({ phase: 'ending', ending }));
      const { container, unmount } = render(<EndingScreen />);
      act(() => { vi.advanceTimersByTime(10_000); });
      expect(container.textContent).not.toMatch(/On shift/);
      unmount();
    }
  });
});
