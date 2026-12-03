import { afterEach, describe, expect, it } from 'vitest';
import { cleanup } from '@testing-library/react';
import { useGame } from '../../src/state/store';

afterEach(cleanup);

describe('chat replies survive closing Chat', () => {
  it('keeps one reply per line in the store, and newShift clears it', () => {
    useGame.getState().newShift();
    useGame.getState().recordReply('C3-name', 'Jamie');
    useGame.getState().recordReply('C3-name', 'Jamie again');
    expect(useGame.getState().chatReplies).toEqual({ 'C3-name': 'Jamie' });
    useGame.getState().newShift();
    expect(useGame.getState().chatReplies).toEqual({});
  });
});
