import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import fc from 'fast-check';
import { eraFor } from '../../src/state/era';
import { Desk } from '../../src/desk/Desk';
import { useGame } from '../../src/state/store';

beforeEach(() => useGame.getState().newShift());
afterEach(cleanup);

describe('era decay', () => {
  it('never moves forward as exposure rises, and stays within 0..3', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 5 }), (e) => {
        const a = eraFor(e);
        return a >= 0 && a <= 3 && eraFor(e + 1) >= a;
      }),
    );
    expect([0, 1, 2, 3, 4].map(eraFor)).toEqual([0, 1, 2, 3, 3]);
  });

  it('the desk shows the era for its exposure and breaks when it falls', () => {
    useGame.getState().jumpTo(2, 0);
    const { container } = render(<Desk />);
    const desk = container.querySelector('.desk') as HTMLElement;
    expect(desk.dataset.era).toBe('0');
    expect(desk.dataset.glitch).toBeUndefined();
    act(() => useGame.setState({ exposure: 1 }));
    expect(desk.dataset.era).toBe('1');
    expect(desk.dataset.glitch).toBe('true');
  });
});
