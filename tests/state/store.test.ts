import { beforeEach, describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { ACT1_LETTERS, ACT2_LETTERS, FINAL_LETTER } from '../../src/data/letters';
import { ACTS, EXPOSURE_MAX } from '../../src/data/timings';
import { useGame } from '../../src/state/store';
import { getLetter } from '../../src/data/lookup';
import { arrivalMs, bySentTime, sentMin } from '../../src/state/schedule';

const g = () => useGame.getState();
const act1 = ACT1_LETTERS.map((l) => l.id);
const act2 = bySentTime(ACT2_LETTERS);
const dueAtStart = act2.filter((l) => sentMin(l.sentAt) <= ACTS[2].startMin);

function toAct2() {
  g().signIn();
  for (const id of act1) g().approve(id);
}
const toAct4 = (exposure = 0) => g().jumpTo(4, exposure);

beforeEach(() => g().newShift());

describe('store: flow', () => {
  it('sign in -> desk, act 1, five Act 1 letters', () => {
    g().signIn();
    expect(g().phase).toBe('desk');
    expect(g().act).toBe(1);
    expect(g().inbox).toEqual(act1);
    expect(act1).toHaveLength(5);
  });

  it('five approve/reject in any mix -> act 2 with letters sent before 02:00 already in, newest on top', () => {
    g().signIn();
    act1.forEach((id, i) => (i % 2 ? g().reject(id) : g().approve(id)));
    expect(g().act).toBe(2);
    expect(g().clock).toBe(ACTS[2].startMin);
    expect(g().inbox).toEqual(dueAtStart.map((l) => l.id).reverse());
    expect(g().pending).toEqual(act2.slice(dueAtStart.length).map((l) => l.id));
  });

  it('a letter arrives when the clock reaches its sent time, never earlier', () => {
    toAct2();
    const next = act2[dueAtStart.length];
    if (!next) return; // act 2 data not written yet
    const at = arrivalMs(next.sentAt, 2);
    g().tick(Math.max(0, at - 50));
    expect(g().inbox).not.toContain(next.id);
    g().tick(100);
    expect(g().inbox[0]).toBe(next.id);
    expect(g().pending).not.toContain(next.id);
  });

  it('a long tick delivers every letter that is due', () => {
    toAct2();
    // Stay under 4 bar ends: an untouched slot means dead air each bar, and 5 would end the shift.
    const dt = ACTS[2].barMs * 4 - 1;
    g().tick(dt);
    expect(g().phase).toBe('desk');
    for (const l of act2.filter((x) => arrivalMs(x.sentAt, 2) <= dt)) {
      expect(g().inbox.includes(l.id) || g().aired.includes(l.id), l.id).toBe(true);
    }
    for (const l of act2.filter((x) => arrivalMs(x.sentAt, 2) > dt)) expect(g().pending, l.id).toContain(l.id);
  });

  it('approve twice: second is refused and refusedAt changes', () => {
    toAct2();
    g().tick(1);
    const [a, b] = g().inbox;
    if (!a || !b) return;
    g().approve(a);
    expect(g().slot).toBe(a);
    const r0 = g().refusedAt;
    g().approve(b);
    expect(g().slot).toBe(a);
    expect(g().refusedAt).not.toBe(r0);
    expect(g().inbox).toContain(b);
  });

  it('approving a letter that is not in the inbox is refused', () => {
    toAct2();
    g().approve('nope');
    expect(g().slot).toBeNull();
  });

  it('dead air raises exposure by exactly 1', () => {
    toAct2();
    const e = g().exposure;
    g().tick(ACTS[2].barMs);
    expect(g().exposure).toBe(e + 1);
    expect(g().log.deadAirCount).toBe(1);
  });

  it('act 4 entry: final letter alone, selected', () => {
    toAct4();
    expect(g().act).toBe(4);
    expect(g().inbox).toEqual([FINAL_LETTER.id]);
    expect(g().selected).toBe(FINAL_LETTER.id);
  });

  it('approve final -> missing', () => {
    toAct4();
    g().approve(FINAL_LETTER.id);
    expect(g().phase).toBe('ending');
    expect(g().ending).toBe('missing');
    expect(g().aired).toContain(FINAL_LETTER.id); // the Missing ending shows this letter, not L5
  });

  it('sign out is refused until the final letter is rejected', () => {
    toAct4();
    g().signOut();
    expect(g().phase).toBe('desk');
  });

  it.each([
    [0, 'deadair'], [1, 'deadair'], [2, 'home'], [3, 'home'], [4, 'home'],
  ])('reject final then sign out at exposure %i -> %s', (e, ending) => {
    toAct4(e);
    g().reject(FINAL_LETTER.id);
    g().signOut();
    expect(g().phase).toBe('ending');
    expect(g().ending).toBe(ending);
  });

  it('retry after Missing: deskCode+1, same act, act letters reloaded', () => {
    for (const act of [2, 3, 4] as const) {
      g().newShift();
      g().jumpTo(act, 1);
      const code = g().deskCode;
      const inbox = [...g().inbox];
      const t = g().clock;
      if (act === 4) g().approve(FINAL_LETTER.id);
      else g().tick(ACTS[act].barMs * 6); // dead air until exposure 5
      expect(g().ending).toBe('missing');
      g().retry();
      expect(g().phase).toBe('desk');
      expect(g().ending).toBeNull();
      expect(g().act).toBe(act);
      expect(g().deskCode).toBe(code + 1);
      expect(g().exposure).toBe(1);
      expect(g().clock).toBe(t);
      expect(g().inbox).toEqual(inbox);
    }
  });
});

describe('store: jumpTo / newShift', () => {
  it.each([1, 2, 3, 4] as const)('jumpTo act %i at exposure 0-4', (act) => {
    for (let e = 0; e <= 4; e++) {
      g().jumpTo(act, e);
      expect(g().phase).toBe('desk');
      expect(g().act).toBe(act);
      expect(g().exposure).toBe(e);
      expect(g().ending).toBeNull();
      if (act >= 2) expect(g().clock).toBe(ACTS[act as 2 | 3 | 4].startMin);
      if (act === 4) expect(g().inbox).toEqual([FINAL_LETTER.id]);
    }
  });

  it('jumpTo clamps exposure to 0..4', () => {
    g().jumpTo(2, 9);
    expect(g().exposure).toBe(4);
    g().jumpTo(2, -3);
    expect(g().exposure).toBe(0);
  });

  it('newShift resets everything but the persona goes back to default', () => {
    g().setPersona({ name: 'Zed' });
    g().jumpTo(3, 3);
    g().newShift();
    expect(g().phase).toBe('public');
    expect(g().act).toBe(0);
    expect(g().exposure).toBe(0);
    expect(g().deskCode).toBe(7);
    expect(g().inbox).toEqual(act1);
    expect(g().persona.name).not.toBe('Zed');
    expect(g().log.attempts).toBe(1);
  });
});

describe('store: properties over random action sequences', () => {
  const arb = fc.oneof(
    fc.record({ k: fc.constant('tick' as const), dt: fc.integer({ min: 0, max: 60_000 }) }),
    fc.record({ k: fc.constant('approve' as const), i: fc.nat(6) }),
    fc.record({ k: fc.constant('reject' as const), i: fc.nat(6) }),
    fc.constant({ k: 'rejectSlot' as const }),
    fc.constant({ k: 'signOut' as const }),
    fc.constant({ k: 'retry' as const }),
    fc.constant({ k: 'signIn' as const }),
  );

  it('exposure 0..5 and monotone, slot <= 1, clock monotone within an attempt', () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 4 }), fc.integer({ min: 0, max: 4 }), fc.array(arb, { maxLength: 60 }), (act, exp, actions) => {
        g().newShift();
        g().jumpTo(act as 1 | 2 | 3 | 4, exp);
        let prev = { exposure: g().exposure, clock: g().clock };
        for (const a of actions) {
          const s = g();
          const pick = s.inbox[a.k === 'approve' || a.k === 'reject' ? a.i % Math.max(1, s.inbox.length) : 0] ?? 'x';
          if (a.k === 'tick') s.tick(a.dt);
          else if (a.k === 'approve') s.approve(pick);
          else if (a.k === 'reject') s.reject(pick);
          else if (a.k === 'rejectSlot') s.rejectSlot();
          else if (a.k === 'signOut') s.signOut();
          else if (a.k === 'signIn') s.signIn();
          else s.retry();
          const n = g();
          expect(n.exposure).toBeGreaterThanOrEqual(0);
          expect(n.exposure).toBeLessThanOrEqual(EXPOSURE_MAX);
          expect(n.slot === null || typeof n.slot === 'string').toBe(true);
          expect(n.inbox.filter((x) => x === n.slot)).toHaveLength(0); // slot letter is never also in the inbox
          if (a.k !== 'retry' && a.k !== 'signIn') {
            expect(n.exposure).toBeGreaterThanOrEqual(prev.exposure);
            expect(n.clock).toBeGreaterThanOrEqual(prev.clock);
          }
          prev = { exposure: n.exposure, clock: n.clock };
        }
      }),
      { numRuns: 100 },
    );
  });
});

describe('store: inbox order (review 2)', () => {
  it('on air the inbox is always newest sent time first', () => {
    g().jumpTo(3, 2);
    for (let t = 0; t < 120; t++) {
      g().tick(1_000);
      if (g().phase !== 'desk') break;
      const s = g();
      const times = s.inbox.map((id) => sentMin(s.stamps[id] ?? getLetter(id)!.sentAt));
      for (let i = 1; i < times.length; i++) expect(times[i - 1]!, s.inbox.join(',')).toBeGreaterThanOrEqual(times[i]!);
    }
  });
});
