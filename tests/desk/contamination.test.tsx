import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, within, render, screen } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import { Chat } from '../../src/desk/Chat';
import { TeamPage } from '../../src/apps/TeamPage';
import { ACT2_LETTERS } from '../../src/data/letters';
import { CONTAMINATION } from '../../src/data/contamination';
import { NOT_REAL } from '../../src/data/lookup';
import { ACTS, CONTAM_DELAY_MS, CONTAM_GONE_MS, CONTAM_SPAN_MS } from '../../src/data/timings';
import { useGame } from '../../src/state/store';

const pane = () => within(document.querySelector('.desk-pane') as HTMLElement);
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
  it('posts the burst in her own room, ends on her normal line, then greys her room and name and replaces the old line', () => {
    render(<Chat />);
    expect(screen.queryByRole('button', { name: /^Dana/ })).toBeNull();
    expect(pane().getByText(/Keep that filled/)).toBeTruthy();
    airWrong(wrongIds[0]!);
    act(() => g().tick(CONTAM_DELAY_MS + CONTAM_SPAN_MS));
    const burst = CONTAMINATION.Dana.burst;
    // The burst is not in the channel.
    expect(pane().queryByText(burst[1]!)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Dana/ }));
    const items = screen.getAllByRole('listitem').map((li) => li.textContent!);
    expect(items.at(-1)).toContain(burst.at(-1)!);
    expect(pane().queryByText(/deactivated/)).toBeNull();

    act(() => g().tick(CONTAM_GONE_MS));
    expect(screen.getByRole('button', { name: /^Dana \(deactivated\)/ })).toBeTruthy();
    expect(document.querySelectorAll('.desk-pane li[data-deactivated="true"]').length).toBe(burst.length);
    fireEvent.click(screen.getByRole('button', { name: /# night-desk/ }));
    expect(pane().getByText(/Come home when you're done\./)).toBeTruthy();
    expect(pane().queryByText(/Keep that filled/)).toBeNull();
    expect(document.querySelectorAll('.desk-pane li[data-deactivated="true"]').length).toBeGreaterThanOrEqual(3); // her earlier lines stay, grey
  });

  it('her later scripted lines are skipped, Vic and Theo still speak', () => {
    render(<Chat />);
    airWrong(wrongIds[0]!);
    act(() => g().tick(CONTAM_DELAY_MS + CONTAM_SPAN_MS + CONTAM_GONE_MS));
    act(() => useGame.setState({ act: 3 }));
    expect(pane().queryByText(/phones are lit/)).toBeNull();
    act(() => useGame.setState({ clock: 160 }));
    fireEvent.click(screen.getByRole('button', { name: /^Vic/ }));
    expect(pane().getByText(/What's your name/)).toBeTruthy();
  });

  it('the Team page lists a deactivated colleague as Missing, and only then', () => {
    render(<TeamPage />);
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
    expect(pane().getByText(/Seven seconds late/)).toBeTruthy();
    act(() => useGame.setState({ gone: { Theo: [] } }));
    act(() => g().echo());
    expect(pane().queryByText(/On the carrier/)).toBeNull();
  });
});
