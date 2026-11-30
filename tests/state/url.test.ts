import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PERSONA } from '../../src/data/persona';
import { useGame } from '../../src/state/store';
import { initFromUrl } from '../../src/state/url';

const g = () => useGame.getState();
beforeEach(() => g().newShift());

describe('initFromUrl', () => {
  it('does nothing without params', () => {
    initFromUrl('');
    expect(g().phase).toBe('public');
  });
  it('?press=1 -> default persona, desk, act 1', () => {
    g().setPersona({ name: 'Zed' });
    initFromUrl('?press=1');
    expect(g().phase).toBe('desk');
    expect(g().act).toBe(1);
    expect(g().persona).toEqual({ name: DEFAULT_PERSONA.name, cat: DEFAULT_PERSONA.cat });
  });
  it.each(['0', 'true', ''])('?press=%s is ignored', (v) => {
    initFromUrl(`?press=${v}`);
    expect(g().phase).toBe('public');
  });
  it.each([1, 2, 3, 4])('?act=%i&exposure=3', (n) => {
    initFromUrl(`?act=${n}&exposure=3`);
    expect(g().act).toBe(n);
    expect(g().exposure).toBe(3);
    expect(g().phase).toBe('desk');
  });
  it('?act=N without exposure -> exposure 0', () => {
    initFromUrl('?act=3');
    expect([g().act, g().exposure]).toEqual([3, 0]);
  });
  it.each(['0', '5', '-1', '2.5', 'x', '', '1e0', ' 2'])('?act=%s is ignored', (v) => {
    initFromUrl(`?act=${v}`);
    expect(g().phase).toBe('public');
  });
  it.each(['5', '-1', 'x', '1.5'])('?act=2&exposure=%s -> exposure 0', (v) => {
    initFromUrl(`?act=2&exposure=${v}`);
    expect([g().act, g().exposure]).toEqual([2, 0]);
  });
  it('unknown params are ignored', () => {
    initFromUrl('?foo=1&exposure=3');
    expect(g().phase).toBe('public');
  });
});
