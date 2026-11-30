import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_PERSONA } from '../../src/data/persona';
import { initPersist, PERSONA_KEY } from '../../src/state/persist';
import { useGame } from '../../src/state/store';

const g = () => useGame.getState();
let off: () => void = () => {};
beforeEach(() => { localStorage.clear(); g().newShift(); });
afterEach(() => off());

describe('persona persistence', () => {
  it('loads a saved persona at startup', () => {
    localStorage.setItem(PERSONA_KEY, JSON.stringify({ name: 'Ada', cat: 'Tofu' }));
    off = initPersist();
    expect(g().persona).toEqual({ name: 'Ada', cat: 'Tofu' });
  });
  it.each(['{bad', '"x"', 'null', '{"name":1,"cat":"c"}', '{"name":"a"}'])('ignores bad saved value %s', (raw) => {
    localStorage.setItem(PERSONA_KEY, raw);
    off = initPersist();
    expect(g().persona).toEqual({ name: DEFAULT_PERSONA.name, cat: DEFAULT_PERSONA.cat });
  });
  it('saves on every change', () => {
    off = initPersist();
    g().setPersona({ name: 'Ada' });
    expect(JSON.parse(localStorage.getItem(PERSONA_KEY)!)).toEqual({ name: 'Ada', cat: DEFAULT_PERSONA.cat });
    g().setPersona({ cat: 'Tofu' });
    expect(JSON.parse(localStorage.getItem(PERSONA_KEY)!)).toEqual({ name: 'Ada', cat: 'Tofu' });
  });
  it('does not write for unrelated changes', () => {
    off = initPersist();
    g().signIn();
    expect(localStorage.getItem(PERSONA_KEY)).toBeNull();
  });
  it('newShift clears it', () => {
    off = initPersist();
    g().setPersona({ name: 'Ada' });
    g().newShift();
    expect(localStorage.getItem(PERSONA_KEY)).toBeNull();
  });
});
