import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { ACTS } from '../../src/data/timings';
import {
  actForClock, addExposure, airSlot, approve, finishAct1Letter, initialState, isLoud,
  pickEnding, rejectSlot, retry, startDesk, tick,
} from '../../src/state/rules';
import type { Act, State, VuSample } from '../../src/state/types';

const ids = Array.from({ length: 40 }, (_, i) => `l${i}`);
const WRONG = new Set(ids.filter((_, i) => i % 2 === 0));
const none = new Set<string>();

const desk = (): State => startDesk(initialState({ name: 'N', cat: 'C' }, [...ids]));
/** Jump to the start of an act through the real transitions. */
function atAct(act: Act): State {
  let s = desk();
  if (act === 1) return s;
  for (let i = 0; i < 5; i++) s = finishAct1Letter(s);
  if (act === 2) return s;
  s = clean(s, ACTS[2].realMs);
  if (act === 3) return s;
  return clean(s, ACTS[3].realMs);
}
/** Advance by ms in 1 s steps, always keeping a right (odd id) letter in the slot: no dead air. */
function clean(s0: State, ms: number): State {
  let s = s0;
  for (let t = 0; t < ms; t += 1000) {
    if (s.slot === null) s = approve(s, s.inbox.find((x) => !WRONG.has(x))!).s;
    s = tick(s, Math.min(1000, ms - t), WRONG);
  }
  return s;
}

type Action =
  | { k: 'tick'; dt: number } | { k: 'approve'; id: string } | { k: 'reject' }
  | { k: 'noise' } | { k: 'name' } | { k: 'finish' };
const actionArb: fc.Arbitrary<Action> = fc.oneof(
  fc.record({ k: fc.constant('tick' as const), dt: fc.integer({ min: 0, max: 40_000 }) }),
  fc.record({ k: fc.constant('approve' as const), id: fc.constantFrom(...ids) }),
  fc.constant({ k: 'reject' as const }),
  fc.constant({ k: 'noise' as const }),
  fc.constant({ k: 'name' as const }),
  fc.constant({ k: 'finish' as const }),
);
const apply = (s: State, a: Action): State => {
  switch (a.k) {
    case 'tick': return tick(s, a.dt, WRONG);
    case 'approve': return approve(s, a.id).s;
    case 'reject': return rejectSlot(s).s;
    case 'noise': return addExposure(s, 'noise');
    case 'name': return addExposure(s, 'name');
    case 'finish': return finishAct1Letter(s);
  }
};
const actions = fc.array(actionArb, { maxLength: 60 });
const startAct = fc.constantFrom<Act>(1, 2, 3, 4);

/** Run actions, calling check(before, after) on each step. */
const run = (act: Act, list: Action[], check: (a: State, b: State) => void) => {
  let s = atAct(act);
  for (const a of list) { const n = apply(s, a); check(s, n); s = n; }
};

describe('timings (task 2)', () => {
  it('matches game-design v5', () => {
    expect(ACTS[2].barMs).toBe(25_000);
    expect(ACTS[3].barMs).toBe(20_000);
    expect(ACTS[4].endMin).toBe(225);
  });
});

describe('addExposure (task 3)', () => {
  it('P1 exposure 0..5 and never decreases', () => {
    fc.assert(fc.property(startAct, actions, (act, list) =>
      run(act, list, (a, b) => {
        expect(b.exposure).toBeGreaterThanOrEqual(a.exposure);
        expect(b.exposure).toBeLessThanOrEqual(5);
        expect(Number.isInteger(b.exposure)).toBe(true);
      })));
  });
  it('P2 noiseExposure <= 2', () => {
    fc.assert(fc.property(startAct, actions, (act, list) =>
      run(act, list, (_, b) => expect(b.noiseExposure).toBeLessThanOrEqual(2))));
  });
  it('P6 no action changes exposure in Acts 1 and 4', () => {
    fc.assert(fc.property(actions, fc.constantFrom<Act>(1, 4), (list, act) =>
      run(act, list, (a, b) => { if (a.act === 1 || a.act === 4) expect(b.exposure).toBe(a.exposure); })));
  });
  it('noise adds 1 twice, then stops; name adds 1', () => {
    let s = atAct(2);
    s = addExposure(addExposure(addExposure(s, 'noise'), 'noise'), 'noise');
    expect(s.exposure).toBe(2);
    expect(addExposure(s, 'name').exposure).toBe(3);
  });
  it('exposure 5 goes to Missing', () => {
    let s = atAct(3);
    for (let i = 0; i < 5; i++) s = addExposure(s, 'name');
    expect(s.exposure).toBe(5);
    expect(s.ending).toBe('missing');
  });
});

describe('tick and acts (task 4)', () => {
  it('P5 clock never decreases', () => {
    fc.assert(fc.property(startAct, actions, (act, list) =>
      run(act, list, (a, b) => expect(b.clock).toBeGreaterThanOrEqual(a.clock))));
  });
  it('P9 act never decreases (no retry)', () => {
    fc.assert(fc.property(startAct, actions, (act, list) =>
      run(act, list, (a, b) => expect(b.act).toBeGreaterThanOrEqual(a.act))));
  });
  it('act boundaries at 02:00, 03:00, 04:30', () => {
    expect(actForClock(59.9)).toBe(1);
    expect(actForClock(60)).toBe(2);
    expect(actForClock(119.9)).toBe(2);
    expect(actForClock(120)).toBe(3);
    expect(actForClock(209.9)).toBe(3);
    expect(actForClock(210)).toBe(4);
  });
  it('Act 1: tick does nothing; 5 finished letters = 60 min, then Act 2 with 25 s bar', () => {
    let s = atAct(1);
    expect(tick(s, 100_000, none).clock).toBe(0);
    for (let i = 0; i < 4; i++) s = finishAct1Letter(s);
    expect(s.clock).toBe(48);
    expect(s.act).toBe(1);
    s = finishAct1Letter(s);
    expect(s.clock).toBe(60);
    expect(s.act).toBe(2);
    expect(s.barLeft).toBe(25_000);
  });
  it('real durations move through the acts; Act 3 bar is 20 s; 04:45 = Missing', () => {
    let s = atAct(2);
    s = clean(s, ACTS[2].realMs);
    // Float leftovers can carry a few ms of Act 3 time past the boundary; allow 1e-6 minutes.
    expect(s.act).toBe(3);
    expect(s.clock).toBeCloseTo(120, 6);
    expect(s.barLeft).toBeCloseTo(20_000, 3);
    s = clean(s, ACTS[3].realMs);
    expect([s.act, s.exposure]).toEqual([4, 0]);
    expect(s.clock).toBeCloseTo(210, 6);
    expect(s.checkpoint.act).toBe(4);
    s = tick(s, ACTS[4].realMs, none);
    expect(s.clock).toBe(225);
    expect(s.ending).toBe('missing');
  });
  it('bar end with empty slot is dead air', () => {
    const s = tick(atAct(2), 25_000, none);
    expect(s.exposure).toBe(1);
    expect(s.barLeft).toBe(25_000);
  });
});

describe('slot (task 5)', () => {
  it('P3 each dead air adds exactly 1 exposure', () => {
    fc.assert(fc.property(fc.constantFrom<Act>(2, 3), fc.integer({ min: 0, max: 4 }), (act, e) => {
      const s = { ...atAct(act), slot: null, exposure: e };
      expect(airSlot(s, WRONG).exposure).toBe(e + 1);
    }));
  });
  it('P4 slot holds at most one letter; second approve refused', () => {
    const a = approve(atAct(2), 'l1');
    expect(a.refused).toBe(false);
    const b = approve(a.s, 'l3');
    expect(b.refused).toBe(true);
    expect(b.s.slot).toBe('l1');
    fc.assert(fc.property(startAct, actions, (act, list) =>
      run(act, list, (_, n) => expect(typeof n.slot === 'string' || n.slot === null).toBe(true))));
  });
  it('wrong letter in slot adds 1, right letter adds 0', () => {
    expect(airSlot(approve(atAct(2), 'l0').s, WRONG).exposure).toBe(1);
    expect(airSlot(approve(atAct(2), 'l1').s, WRONG).exposure).toBe(0);
  });
  it('reject refused within 3 s of bar end, allowed before', () => {
    const s = approve(atAct(2), 'l1').s;
    const late = tick(s, 22_000, WRONG); // 3000 ms left
    expect(rejectSlot(late).refused).toBe(true);
    const early = tick(s, 21_999, WRONG); // 3001 ms left
    const r = rejectSlot(early);
    expect(r.refused).toBe(false);
    expect(r.s.slot).toBeNull();
    expect(r.s.rejected).toContain('l1');
  });
});

describe('isLoud (task 6)', () => {
  const run1 = (v: Partial<VuSample>, ms: number): VuSample[] =>
    Array.from({ length: ms / 100 + 1 }, (_, i) => ({ t: i * 100, pointerPxPerS: 300, clicksPerS: 1, ...v }));
  it('normal hover speed is never loud', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 1200 }), fc.integer({ min: 0, max: 5 }), (px, c) =>
      !isLoud(run1({ pointerPxPerS: px, clicksPerS: c }, 20_000))));
  });
  it('1.5 s over threshold is not loud; more is', () => {
    expect(isLoud(run1({ pointerPxPerS: 1300 }, 1500))).toBe(false);
    expect(isLoud(run1({ pointerPxPerS: 1300 }, 1600))).toBe(true);
    expect(isLoud(run1({ clicksPerS: 6 }, 2000))).toBe(true);
  });
  it('a calm sample resets the red run', () => {
    const s = [...run1({ pointerPxPerS: 1300 }, 1600), { t: 1700, pointerPxPerS: 0, clicksPerS: 0 }];
    expect(isLoud(s)).toBe(false);
  });
});

describe('pickEnding (task 7)', () => {
  it('P7 R16 order', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 5 }), fc.boolean(), fc.integer({ min: 0, max: 225 }), (exposure, approved4B, clock) => {
      const e = pickEnding({ exposure, clock }, { approved4B });
      if (exposure === 5 || approved4B || clock >= 225) expect(e).toBe('missing');
      else if (exposure >= 2) expect(e).toBe('home');
      else expect(e).toBe('deadair');
    }));
  });
});

describe('checkpoint and retry (task 8)', () => {
  it('P8 retry returns the checkpoint, deskCode +1', () => {
    fc.assert(fc.property(startAct, actions, (act, list) => {
      let s = atAct(act);
      for (const a of list) s = apply(s, a);
      const r = retry(s);
      const c = s.checkpoint;
      expect(r.deskCode).toBe(s.deskCode + 1);
      expect(r.act).toBe(c.act);
      expect(r.clock).toBe(c.clock);
      expect(r.exposure).toBe(c.exposure);
      expect(r.inbox).toEqual(c.inbox);
      expect(r.slot).toBe(c.slot);
      expect(r.ending).toBeNull();
      expect(r.phase).toBe('desk');
      expect(r.checkpoint).toEqual(c);
    }));
  });
  it('retry after Missing in Act 3 restarts Act 3 with its start exposure', () => {
    let s = addExposure(atAct(2), 'name');
    s = clean(s, ACTS[2].realMs);
    const startExposure = s.exposure;
    for (let i = 0; i < 5; i++) s = addExposure(s, 'name');
    expect(s.ending).toBe('missing');
    const r = retry(s);
    expect([r.act, r.clock, r.exposure, r.deskCode]).toEqual([3, 120, startExposure, 8]);
    expect(r.log.attempts).toBe(2);
  });
});
