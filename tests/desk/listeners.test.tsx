import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import fc from 'fast-check';
import { TopBar, listeners } from '../../src/desk/TopBar';
import { useGame } from '../../src/state/store';
import { LISTENER_BASE } from '../../src/data/timings';

beforeEach(() => useGame.getState().newShift());
afterEach(cleanup);

describe('live listener count', () => {
  it('rises by exactly one per exposure at the same clock', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 225 }), fc.integer({ min: 0, max: 4 }), (clock, e) =>
        listeners(clock, e + 1) === listeners(clock, e) + 1,
      ),
    );
  });

  it('stays near the base (drift within 9)', () => {
    for (let c = 0; c <= 225; c++) expect(Math.abs(listeners(c, 0) - LISTENER_BASE)).toBeLessThanOrEqual(9);
  });

  it('shows on air only', () => {
    useGame.getState().signIn();
    render(<TopBar />);
    expect(screen.queryByTestId('listeners')).toBeNull();
    cleanup();
    useGame.getState().jumpTo(2, 1);
    render(<TopBar />);
    expect(screen.getByTestId('listeners').textContent).toContain(listeners(useGame.getState().clock, 1).toLocaleString('en-US'));
  });
});
