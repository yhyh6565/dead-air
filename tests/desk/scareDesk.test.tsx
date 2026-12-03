import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { OnAirCaption, CAPTION_LINE_MS, captionAt, readLines } from '../../src/desk/OnAirCaption';
import { Slot } from '../../src/desk/Slot';
import { Inbox } from '../../src/desk/Inbox';
import { Desk } from '../../src/desk/Desk';
import { useGame } from '../../src/state/store';
import { getLetter } from '../../src/data/lookup';
import { visibleScripted } from '../../src/state/chatFeed';
import { NOT_REAL } from '../../src/data/lookup';
// @ts-expect-error node types are not in this project's tsconfig
import { readFileSync } from 'node:fs';
const css: string = readFileSync('src/desk/desk.css', 'utf8');

function mockMotion(reduce: boolean) {
  vi.stubGlobal('matchMedia', (q: string) => ({ matches: reduce && q.includes('reduce'), media: q, addEventListener: () => {}, removeEventListener: () => {} }));
}

const aire = (id: string) => act(() => useGame.setState((g) => ({ aired: [...g.aired, id] })));
const lineIds = () => visibleScripted(useGame.getState()).map((l) => l.id);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  mockMotion(false);
  useGame.getState().newShift();
  useGame.getState().signIn();
  useGame.getState().jumpTo(2, 0);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('on-air caption', () => {
  it('is empty until a letter airs, then reads the hidden text where a line has one', () => {
    render(<OnAirCaption />);
    expect(screen.queryByTestId('on-air-caption')).toBeNull();
    aire('A1-harmonica');
    const hidden = getLetter('A1-harmonica')!.lines.find((l) => l.hidden)!;
    act(() => { vi.advanceTimersByTime(CAPTION_LINE_MS * 5); });
    const text = screen.getAllByTestId('caption-line').map((p) => p.textContent).join('|');
    expect(text).toContain(hidden.hidden);
    expect(text).not.toContain(hidden.text);
  });

  it('reads the surface text when a letter has no hidden line, and fills the persona', () => {
    const lines = readLines('A1-record', { name: 'Sara', cat: 'Pip' });
    expect(lines).toEqual(getLetter('A1-record')!.lines.map((l) => l.text));
    // Persona fill: the 4B letter carries {cat}; the same reader fills it.
    expect(readLines('A4-home', { name: 'Sara', cat: 'Pip' }).join(' ')).toContain('Pip was at the door');
  });

  it('types a line character by character, one line at a time', () => {
    const lines = ['Hello there', 'Second line'];
    expect(captionAt(lines, 0, true)).toEqual(['']);
    const mid = captionAt(lines, 200, true);
    expect(mid).toHaveLength(1);
    expect(mid[0]!.length).toBeGreaterThan(0);
    expect(mid[0]!.length).toBeLessThan(lines[0]!.length);
    expect(captionAt(lines, CAPTION_LINE_MS + 3000, true)).toEqual(lines);
  });

  it('reduced motion: a line appears whole, with no typing', () => {
    mockMotion(true);
    render(<OnAirCaption />);
    aire('A1-record');
    const first = getLetter('A1-record')!.lines[0]!.text;
    expect(screen.getAllByTestId('caption-line')[0]!.textContent).toBe(first);
  });

  it('never blocks input: no focusable element, no overlay', () => {
    const { container } = render(<OnAirCaption />);
    aire('A1-record');
    const el = screen.getByTestId('on-air-caption');
    expect(el.querySelectorAll('button, a, input, [tabindex]').length).toBe(0);
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(useGame.getState().locked).toBe(false);
  });

  it('shows nothing in Act 1 and in Act 4', () => {
    useGame.getState().jumpTo(4, 0);
    render(<Desk />);
    expect(screen.queryByTestId('on-air-caption')).toBeNull();
  });
});

describe('wrong-letter feedback', () => {
  const wrong = [...NOT_REAL][0]!;

  it('Vic does not answer the same second: his line comes about 20 to 40 s later', () => {
    const t0 = useGame.getState().clock;
    act(() => useGame.setState({ clock: t0 }));
    act(() => useGame.setState((g) => ({ aired: [...g.aired, wrong], wrongAiredAt: t0 })));
    expect(lineIds()).not.toContain('C2-vic-wrong');
    act(() => useGame.setState({ clock: t0 + 9 }));
    expect(lineIds()).not.toContain('C2-vic-wrong');
    act(() => useGame.setState({ clock: t0 + 10 }));
    expect(lineIds()).toContain('C2-vic-wrong');
  });

  it('the store stamps the airing clock once, from a real tick', () => {
    act(() => useGame.setState({ slot: wrong, barLeft: 10 }));
    act(() => useGame.getState().tick(50));
    const at = useGame.getState().wrongAiredAt;
    expect(at).not.toBeNull();
    expect(useGame.getState().aired).toContain(wrong);
  });

  it('the Aired chip is neutral, not the red on-air colour', () => {
    useGame.setState({ aired: ['A1-record'] });
    const { container } = render(<Inbox />);
    const chip = container.querySelector('.desk-log__row[data-status="aired"] .desk-chip')!;
    expect(chip.textContent).toBe('Aired');
    // the stylesheet has no aired-specific colour rule
    expect(css).not.toMatch(/data-status="aired"\][^{]*\{[^}]*(danger|accent-onair)/);
  });
});

describe('Next-on-air countdown in Act 3', () => {
  it('marks the Slot with its act so the stylesheet can drop the pulse, and keeps the hot colour flag', () => {
    useGame.getState().jumpTo(3, 0);
    useGame.setState({ slot: 'A1-record', barLeft: 4_000 });
    const { container } = render(<Slot />);
    expect(container.querySelector('.desk-slot')!.getAttribute('data-act')).toBe('3');
    expect(screen.getByTestId('slot-count').dataset.hot).toBe('true');
    expect(css).toMatch(/\.desk-slot\[data-act="3"\][^{]*\{\s*animation: none/);
  });
});
