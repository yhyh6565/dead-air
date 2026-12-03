// Contamination bursts call the reader by name, and Chat fills {name} before it shows them.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Chat } from '../../src/desk/Chat';
import { ACT2_LETTERS } from '../../src/data/letters';
import { CONTAMINATION } from '../../src/data/contamination';
import { NOT_REAL } from '../../src/data/lookup';
import { ACTS, CONTAM_DELAY_MS, CONTAM_SPAN_MS } from '../../src/data/timings';
import { fill } from '../../src/data/fill';
import { useGame } from '../../src/state/store';

const g = () => useGame.getState();

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  g().newShift();
  g().signIn();
  g().jumpTo(2, 0);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('burst lines call the reader by name', () => {
  it("Dana's burst shows the persona name in her room, never the raw slot", () => {
    useGame.setState({ persona: { ...g().persona, name: 'Sam' } });
    render(<Chat />);
    const id = ACT2_LETTERS.find((l) => NOT_REAL.has(l.id))!.id;
    useGame.setState({ inbox: [id], pending: [], queued: [], barLeft: ACTS[2].barMs });
    act(() => { g().approve(id); g().tick(ACTS[2].barMs); });
    act(() => g().tick(CONTAM_DELAY_MS + CONTAM_SPAN_MS));
    fireEvent.click(screen.getByRole('button', { name: /^Dana/ }));
    const shown = screen.getAllByRole('listitem').map((li) => li.textContent!).join('\n');
    const named = CONTAMINATION.Dana.burst.filter((s) => s.includes('{name}')).map((s) => fill(s, g().persona));
    expect(named.length).toBeGreaterThan(0);
    for (const s of named) expect(shown).toContain(s);
    expect(shown).toContain('Good morning, Sam.');
    expect(shown).not.toContain('{name}');
  });
});
