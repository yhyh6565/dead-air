import { beforeEach, describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { ACT1_LETTERS, ACT2_LETTERS, FINAL_LETTER } from '../../src/data/letters';
import { ACTS, ARRIVAL_MS, EXPOSURE_MAX, INBOX_START } from '../../src/data/timings';
import { useGame } from '../../src/state/store';

const g = () => useGame.getState();
const act1 = ACT1_LETTERS.map((l) => l.id);
const FIRST = Math.min(INBOX_START[2], ACT2_LETTERS.length);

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

  it('five approve/reject in any mix -> act 2 with the first letters on top', () => {
    g().signIn();
    act1.forEach((id, i) => (i % 2 ? g().reject(id) : g().approve(id)));
    expect(g().act).toBe(2);
    expect(g().clock).toBe(ACTS[2].startMin);
    expect(g().inbox.slice(0, FIRST)).toEqual(ACT2_LETTERS.slice(0, FIRST).map((l) => l.id));
    expect(g().inbox).toHaveLength(FIRST);
    expect(g().pending).toHaveLength(Math.max(0, ACT2_LETTERS.length - FIRST));
  });

  it('tick delivers one arrival per ARRIVAL_MS (and several for a long tick)', () => {
    toAct2();
    const n = g().pending.length;
    if (n < 2) return; // act 2 data not written yet
    const before = g().inbox.length;
    g().tick(ARRIVAL_MS[2] - 1);
    expect(g().inbox.length).toBe(before);
    g().tick(1);
    expect(g().inbox.length).toBe(before + 1);
    expect(g().inbox[0]).toBe(ACT2_LETTERS[FIRST]!.id);
    g().tick(ARRIVAL_MS[2] * 2);
    // Count arrivals, not inbox size: at 25 s the bar ends and dead air airs the top letter.
    expect(g().pending.length).toBe(n - Math.min(3, n));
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
