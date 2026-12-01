import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Chat } from '../../src/desk/Chat';
import { StaffTab } from '../../src/desk/StaffTab';
import { ACT2_LETTERS } from '../../src/data/letters';
import { CONTAMINATION } from '../../src/data/contamination';
import { NOT_REAL } from '../../src/data/lookup';
import { ACTS, CONTAM_DELAY_MS, CONTAM_GONE_MS, CONTAM_SPAN_MS } from '../../src/data/timings';
import { useGame } from '../../src/state/store';

const g = () => useGame.getState();
const wrongIds = ACT2_LETTERS.filter((l) => NOT_REAL.has(l.id)).map((l) => l.id);

function airWrong(id: string) {
  useGame.setState({ inbox: [id], pending: [], queued: [], barLeft: ACTS[2].barMs });
  act(() => {
    g().approve(id);
    g().tick(ACTS[2].barMs);
  });
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  g().newShift();
  g().signIn();
  g().jumpTo(2, 0);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Dana goes', () => {
  it('posts the burst, ends on her normal line, then is greyed with a line she never wrote', () => {
    render(<Chat />);
    expect(screen.queryByText(/Come home when/)).toBeNull();
    expect(screen.getByText(/Keep that filled/)).toBeTruthy();
    airWrong(wrongIds[0]!);
    act(() => g().tick(CONTAM_DELAY_MS + CONTAM_SPAN_MS));
    const burst = CONTAMINATION.Dana.burst;
    expect(screen.getAllByText((t) => t.includes(CONTAMINATION.Dana.normal)).length).toBeGreaterThanOrEqual(2);
    const items = screen.getAllByRole('listitem').map((li) => li.textContent!);
    expect(items.at(-1)).toContain(burst.at(-1)!);
    expect(screen.queryByText(/deactivated/)).toBeNull();

    act(() => g().tick(CONTAM_GONE_MS));
    const greyed = document.querySelectorAll('li[data-deactivated="true"]');
    expect(greyed.length).toBeGreaterThanOrEqual(burst.length + 3); // burst plus her earlier lines
    expect(screen.getAllByText(/\(deactivated\)/).length).toBe(greyed.length);
    expect(screen.getByText(/Come home when you're done\./)).toBeTruthy();
    expect(screen.queryByText(/Keep that filled/)).toBeNull();
  });

  it('her later scripted lines are skipped, Vic and Theo still speak', () => {
    render(<Chat />);
    airWrong(wrongIds[0]!);
    act(() => g().tick(CONTAM_DELAY_MS + CONTAM_SPAN_MS + CONTAM_GONE_MS));
    act(() => useGame.setState({ act: 3 }));
    expect(screen.queryByText(/phones are lit/)).toBeNull();
    act(() => useGame.setState({ clock: 160 }));
    expect(screen.getByText(/What's your name/)).toBeTruthy();
  });

  it('the Staff tab lists a deactivated colleague as Missing, and only then', () => {
    render(<StaffTab />);
    expect(screen.queryByText('PR-02')).toBeNull();
    airWrong(wrongIds[0]!);
    act(() => g().tick(CONTAM_DELAY_MS + CONTAM_SPAN_MS + CONTAM_GONE_MS));
    const row = screen.getByText('PR-02').closest('tr')!;
    expect(row.textContent).toContain('Missing');
  });
});

describe('Theo echo line', () => {
  it('appears after an echo, in order, and not once Theo is gone', () => {
    render(<Chat />);
    act(() => g().echo());
    expect(screen.getByText(/Seven seconds late/)).toBeTruthy();
    act(() => useGame.setState({ gone: { Theo: [] } }));
    act(() => g().echo());
    expect(screen.queryByText(/On the carrier/)).toBeNull();
  });
});
