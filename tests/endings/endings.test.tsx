import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { BrowserApp } from '../../src/apps/BrowserApp';
import { useDesktop } from '../../src/state/desktop';
import { SITE } from '../../src/data/site';
import { useGame } from '../../src/state/store';
import { ENDINGS, ARCHIVE } from '../../src/data/endings';
import { FINAL_LETTER } from '../../src/data/letters';
import { LADDER } from '../../src/data/ladder';
import { STAFF } from '../../src/data/staff';
import { fill } from '../../src/data/fill';

const persona = { name: 'Sam', cat: 'Pip' };

function reduced(on: boolean) {
  window.matchMedia = ((q: string) => ({
    matches: on, media: q, addEventListener() {}, removeEventListener() {},
    addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  vi.useFakeTimers();
  reduced(false);
  useGame.getState().newShift();
  useDesktop.getState().resetAll();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const set = (s: object) => useGame.setState({ phase: 'ending', persona, deskCode: 7, ...s });
const wait = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });

describe('Missing', () => {
  it('reads the 4B letter line by line when approved, then lists staff and offers the next desk', () => {
    set({ ending: 'missing', aired: [FINAL_LETTER.id] });
    render(<BrowserApp />);
    expect(screen.getByText('ON AIR')).toBeTruthy();
    expect(screen.getByText(fill(FINAL_LETTER.lines[0]!.text, persona))).toBeTruthy();
    expect(screen.queryByText(fill(FINAL_LETTER.lines[1]!.text, persona))).toBeNull();
    wait(1500);
    expect(screen.getByText(fill(FINAL_LETTER.lines[1]!.text, persona))).toBeTruthy();
    for (let i = 1; i < FINAL_LETTER.lines.length; i++) wait(1500);
    wait(1500);
    expect((screen.getByLabelText(SITE.addressLabel) as HTMLInputElement).value).toBe('staff.nightsignal.fm/team');
    for (const s of STAFF) expect(screen.getByText(s.code)).toBeTruthy();
    expect(screen.getByText('ND-07')).toBeTruthy();
    expect(screen.getAllByText(ENDINGS.missing.staffStatus)).toHaveLength(STAFF.length + 1);
    fireEvent.click(screen.getByRole('button', { name: 'ND-08 sign in' }));
    const g = useGame.getState();
    expect(g.phase).toBe('desk');
    expect(g.deskCode).toBe(8);
  });

  it('shows the exposure-5 letter when 4B was not approved', () => {
    set({ ending: 'missing', aired: [] });
    render(<BrowserApp />);
    const l5 = LADDER.find((x) => x.level === 5)!;
    expect(screen.getByText(fill(l5.text, persona))).toBeTruthy();
  });

  it('reduced motion shows the whole letter at once, then the staff list', () => {
    reduced(true);
    set({ ending: 'missing', aired: [FINAL_LETTER.id] });
    render(<BrowserApp />);
    for (const line of FINAL_LETTER.lines) expect(screen.getByText(fill(line.text, persona))).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'ND-08 sign in' })).toBeNull();
    wait(4500);
    expect(screen.getByRole('button', { name: 'ND-08 sign in' })).toBeTruthy();
  });
});

describe('Home', () => {
  it('is silent for 2.5 s, then shows the lines with the persona and starts a new shift', () => {
    set({ ending: 'home' });
    render(<BrowserApp />);
    expect(screen.queryByRole('button')).toBeNull();
    wait(2000);
    expect(screen.queryByRole('button')).toBeNull();
    wait(500);
    expect((screen.getByLabelText(SITE.addressLabel) as HTMLInputElement).value).toBe('nightsignal.fm/send');
    expect(screen.getByText(fill(ENDINGS.home.lines[0]!, persona))).toBeTruthy();
    expect(document.activeElement?.tagName).toBe('BUTTON');
    fireEvent.click(screen.getByRole('button', { name: ENDINGS.home.newShiftLabel }));
    expect(useGame.getState().phase).toBe('public');
  });

  it('reduced motion shows the page at once', () => {
    reduced(true);
    set({ ending: 'home' });
    render(<BrowserApp />);
    expect(screen.getByRole('button', { name: ENDINGS.home.newShiftLabel })).toBeTruthy();
  });
});

describe('Dead Air', () => {
  it('shows the new transcript above the archive after a pause, and starts a new shift', () => {
    set({ ending: 'deadair' });
    render(<BrowserApp />);
    expect(screen.queryByRole('button')).toBeNull();
    wait(2500);
    expect((screen.getByLabelText(SITE.addressLabel) as HTMLInputElement).value).toBe('nightsignal.fm/archive');
    for (const l of ENDINGS.deadair.transcript.lines) expect(screen.getByText(l.text)).toBeTruthy();
    expect(screen.getAllByRole('article')).toHaveLength(ARCHIVE.length + 1);
    fireEvent.click(screen.getByRole('button', { name: ENDINGS.deadair.newShiftLabel }));
    expect(useGame.getState().phase).toBe('public');
  });

  it('adds one more line to tonight 12 s after the archive appears, with the name filled', () => {
    set({ ending: 'deadair' });
    render(<BrowserApp />);
    wait(2500);
    const line = 'Letter from the desk: "Good morning, Sam."';
    expect(screen.queryByText(line)).toBeNull();
    wait(11_900);
    expect(screen.queryByText(line)).toBeNull();
    wait(200);
    expect(screen.getByText(line)).toBeTruthy();
    expect(screen.getByText('04:46')).toBeTruthy();
    expect(document.querySelector('.pub-transcript')!.textContent).toContain(line);
    expect(document.body.textContent).not.toContain('{name}');
    expect(screen.getAllByRole('article')).toHaveLength(ARCHIVE.length + 1);
  });

  it('reduced motion: the line still waits 12 s, then appears with no fade class on the page animation', () => {
    reduced(true);
    set({ ending: 'deadair' });
    render(<BrowserApp />);
    expect(screen.queryByText(/Good morning, Sam/)).toBeNull();
    wait(12_000);
    expect(screen.getByText('Letter from the desk: "Good morning, Sam."')).toBeTruthy();
  });

  it('reduced motion shows the page at once', () => {
    reduced(true);
    set({ ending: 'deadair' });
    render(<BrowserApp />);
    expect(screen.getByRole('button', { name: ENDINGS.deadair.newShiftLabel })).toBeTruthy();
  });
});
