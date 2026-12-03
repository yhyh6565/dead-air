import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { TeamPage } from '../../src/apps/TeamPage';
import { axisPct, CUT } from '../../src/apps/Roster';
import { useGame } from '../../src/state/store';

beforeEach(() => useGame.getState().newShift());
afterEach(cleanup);

describe('shift roster', () => {
  it('draws one bar per ND-01 to ND-06, every one ending at the 04:45 cut', () => {
    const { container } = render(<TeamPage />);
    const rows = [...container.querySelectorAll('.roster__row')];
    expect(rows.map((r) => r.getAttribute('data-code'))).toEqual(['ND-01', 'ND-02', 'ND-03', 'ND-04', 'ND-05', 'ND-06']);
    const widths = rows.map((r) => (r.querySelector('.roster__bar') as HTMLElement).style.width);
    expect(new Set(widths).size).toBe(1);
    expect(parseFloat(widths[0]!)).toBeLessThan(axisPct(CUT));
    expect(axisPct(CUT)).toBeCloseTo(93.75, 2);
    expect(container.querySelectorAll('.roster__cut')).toHaveLength(1);
    expect(screen.getByRole('img', { name: /ends at 04:45/ })).toBeTruthy();
  });

  it('keeps the table as the only text for desk codes and statuses', () => {
    render(<TeamPage />);
    expect(screen.getAllByText('Missing')).toHaveLength(6);
    expect(screen.getAllByText('ND-01')).toHaveLength(1);
  });
});
