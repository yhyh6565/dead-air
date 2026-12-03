import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Desk } from '../../src/desk/Desk';
import { Slot } from '../../src/desk/Slot';
import { Inbox } from '../../src/desk/Inbox';
import { backTimer, logEntries, mmss, readLength } from '../../src/desk/log';
import { deskWindowTitle } from '../../src/shell/labels';
import { Shell, reset } from '../shell/helpers';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { ACTS } from '../../src/data/timings';

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  useGame.getState().newShift();
  useGame.getState().signIn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('log rows and status chips', () => {
  it('inbox rows carry a hard time, a read length and a New chip', () => {
    const { container } = render(<Inbox />);
    const row = container.querySelector('.desk-row')!;
    expect(row.querySelector('.desk-row__time')!.textContent).toMatch(/^\d\d:\d\d$/);
    expect(row.querySelector('.desk-row__len')!.textContent).toMatch(/^\d:\d\d$/);
    expect(row.querySelector('.desk-chip')!.textContent).toBe('New');
  });

  it('shows Next for the slot letter, and Aired and Held for what has gone by', () => {
    useGame.getState().jumpTo(2, 0);
    useGame.setState({ slot: 'A1-harmonica', aired: ['A1-record'], rejected: ['A1-desk'] });
    const { container } = render(<Inbox />);
    const status = (id: string) => [...container.querySelectorAll('.desk-log__row')].find((r) => r.querySelector('.desk-log__sender') && r.getAttribute('data-status') === id);
    expect(status('next')!.querySelector('.desk-chip')!.textContent).toBe('Next');
    expect(status('aired')!.querySelector('.desk-chip')!.textContent).toBe('Aired');
    expect(status('held')!.querySelector('.desk-chip')!.textContent).toBe('Held');
    // log rows are plain text, never buttons: the focus order of the inbox is unchanged
    expect(container.querySelectorAll('.desk-log button').length).toBe(0);
  });

  it('log helpers: no hints, newest sent time first, m:ss', () => {
    expect(mmss(24)).toBe('0:24');
    expect(mmss(65)).toBe('1:05');
    expect(readLength(5)).toBe('0:23');
    expect(logEntries(null, [], [], {})).toEqual([]);
    const e = logEntries('A1-harmonica', ['A1-harmonica', 'A1-record'], [], {});
    expect(e.map((x) => x.status)).toEqual(['next', 'aired']);
  });
});

describe('back-timer', () => {
  it('follows the slot bar and turns red in the last five seconds', () => {
    useGame.getState().jumpTo(2, 0);
    render(<Slot />);
    const count = screen.getByTestId('slot-count');
    const bar = ACTS[2].barMs;
    expect(count.textContent).toBe(mmss(bar / 1000));
    expect(count.dataset.hot).toBe('false');
    act(() => useGame.setState({ barLeft: 24_000 }));
    expect(count.textContent).toBe('0:24');
    act(() => useGame.setState({ barLeft: 5_000 }));
    expect(count.textContent).toBe('0:05');
    expect(count.dataset.hot).toBe('true');
    act(() => useGame.setState({ barLeft: 5_001 }));
    expect(count.dataset.hot).toBe('false');
    expect(backTimer(4_200)).toBe(5);
  });

  it('is absent when the slot is greyed (no live bar)', () => {
    render(<Slot />);
    expect(screen.queryByTestId('slot-count')).toBeNull();
  });
});

describe('studio identity', () => {
  it('the Desk window title carries the desk code', () => {
    expect(deskWindowTitle(7)).toBe('Studio B \u00b7 Letter desk \u00b7 ND-07');
    useDesktop.setState({ open: ['desk'], z: ['desk'] } as never);
    reset();
    useGame.getState().signIn();
    useDesktop.getState().openWindow('desk');
    render(<Shell />);
    expect(document.querySelector('[data-window="desk"]')!.getAttribute('aria-label')).toBe('Studio B \u00b7 Letter desk \u00b7 ND-07');
    act(() => useGame.setState({ deskCode: 8 }));
    expect(document.querySelector('.wframe__title')!.textContent).toBe('Studio B \u00b7 Letter desk \u00b7 ND-08');
  });

  it('the header has a clock wheel with the red 04:45 mark and keeps the Shift text', () => {
    useGame.getState().jumpTo(2, 0);
    render(<Desk />);
    expect(screen.getByTestId('clock-wheel')).toBeTruthy();
    expect(screen.getByTestId('clock-mark').getAttribute('data-mark')).toBe('04:45');
    expect(screen.getByTestId('clock-mark').getAttribute('stroke')).toBe('var(--color-accent-onair)');
    expect(screen.getByTestId('shift-clock').textContent).toMatch(/^Shift \d\d:\d\d$/);
    expect(screen.getByTestId('desk-code').textContent).toBe('ND-07');
    expect(screen.getByTestId('clock-wheel').getAttribute('aria-hidden')).toBe('true');
  });

  it('desk words follow the copy rules', () => {
    const words = JSON.stringify([deskWindowTitle(7)]);
    expect(words).not.toMatch(/\b(player|level|game|retry|click|save|exposure|quota|segment|act)\b/i);
    expect(words).not.toContain('!');
  });
});

describe('Desk header: station state', () => {
  it('ON AIR is off before 02:00 and lit in Act 2; the listener count appears from Act 2; the mic meter is there', () => {
    const { container } = render(<Desk />);
    const onair = () => container.querySelector('.desk-head .desk-onair')!;
    expect(onair().textContent).toMatch(/ON AIR: off/);
    expect(screen.queryByTestId('listeners')).toBeNull();
    expect(screen.getByTestId('vu').textContent).toMatch(/Desk mic/);
    act(() => useGame.getState().jumpTo(2, 0));
    expect(onair().getAttribute('data-lit')).toBe('true');
    expect(screen.getByTestId('listeners').getAttribute('aria-label')).toMatch(/^Listening [\d,]+$/);
  });
});
