import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { TeamPage } from '../../src/apps/TeamPage';
import { useGame } from '../../src/state/store';

afterEach(cleanup);

describe('Team page order', () => {
  it('puts this desk first on the Missing ending, last during the shift', () => {
    useGame.getState().newShift();
    const code = `ND-0${useGame.getState().deskCode}`;
    const first = (c: HTMLElement) => c.querySelector('tbody tr th')!.textContent;
    const last = (c: HTMLElement) => [...c.querySelectorAll('tbody tr th')].at(-1)!.textContent;
    const a = render(<TeamPage ending />);
    expect(first(a.container)).toBe(code);
    cleanup();
    const b = render(<TeamPage />);
    expect(last(b.container)).toBe(code);
  });
});
