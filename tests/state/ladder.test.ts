import { beforeEach, describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { ACT1_LETTERS, ACT2_LETTERS, ACT3_LETTERS } from '../../src/data/letters';
import { useGame } from '../../src/state/store';
import { clockStamp, isSeen, L0_DELAY_MS, THANKS_ID } from '../../src/state/ladder';

const g = () => useGame.getState();
const act1 = ACT1_LETTERS.map((l) => l.id);
const SCHEDULED = new Set([...ACT2_LETTERS, ...ACT3_LETTERS].map((l) => l.id));
const EXTRA = ['L0', 'L1', 'L2', 'L3', 'L4', 'L5', THANKS_ID];

const toAct2 = () => {
  g().signIn();
  for (const id of act1) g().approve(id);
};
const count = (id: string) => {
  const s = g();
  return s.inbox.filter((x) => x === id).length + s.aired.filter((x) => x === id).length +
    s.rejected.filter((x) => x === id).length + (s.slot === id ? 1 : 0);
};
const scheduledSeen = () => [...SCHEDULED].filter((id) => isSeen(g(), id)).length;

beforeEach(() => g().newShift());

type Op = { t: 'tick'; ms: number } | { t: 'approve' | 'reject'; i: number } | { t: 'noise' | 'rejectSlot' | 'retry' };
const op: fc.Arbitrary<Op> = fc.oneof(
  { weight: 5, arbitrary: fc.integer({ min: 100, max: 40_000 }).map((ms) => ({ t: 'tick', ms }) as Op) },
  { weight: 2, arbitrary: fc.record({ t: fc.constantFrom('approve', 'reject'), i: fc.nat(5) }) as fc.Arbitrary<Op> },
  { weight: 2, arbitrary: fc.constant<Op>({ t: 'noise' }) },
  { weight: 1, arbitrary: fc.constant<Op>({ t: 'rejectSlot' }) },
  { weight: 1, arbitrary: fc.constant<Op>({ t: 'retry' }) },
);

describe('ladder letters and X-thanks', () => {
  it('L0 arrives about 20 s after ON AIR, at exposure 0, stamped', () => {
    toAct2();
    expect(g().inbox).not.toContain('L0');
    g().tick(L0_DELAY_MS - 500);
    expect(g().inbox).not.toContain('L0');
    g().tick(1000);
    expect(g().inbox).toContain('L0');
    expect(g().stamps['L0']).toBe(clockStamp(g().clock));
  });

  it('exposure 1 queues L1 right after the next scheduled arrival', () => {
    toAct2();
    g().tick(L0_DELAY_MS + 100);
    g().noise();
    expect(g().queued).toEqual(['L1']);
    expect(g().inbox).not.toContain('L1');
    const before = g().pending.length;
    for (let i = 0; i < 400 && g().pending.length === before; i++) g().tick(500);
    expect(g().inbox).toContain('L1');
    expect(g().stamps['L1']).toMatch(/^\d\d:\d\d$/);
    expect(g().queued).toEqual([]);
  });

  it('exposure 5 puts L5 in aired', () => {
    toAct2();
    g().jumpTo(2, 4);
    g().noise();
    g().noise(); // noise cap is 2 per shift, so also dead air below
    for (let i = 0; i < 20 && g().phase === 'desk'; i++) g().tick(25_000);
    expect(g().ending).toBe('missing');
    expect(g().aired).toContain('L5');
    expect(count('L5')).toBe(1);
  });

  it('first on-air reject -> X-thanks is the next arrival, once; retry lets it arrive again', () => {
    toAct2();
    g().tick(1000);
    g().reject(g().inbox[0]!);
    expect(g().queued[0]).toBe(THANKS_ID);
    const before = g().pending.length;
    for (let i = 0; i < 400 && g().pending.length === before; i++) g().tick(500);
    expect(g().inbox[0]).toBe(THANKS_ID);
    expect(g().stamps[THANKS_ID]).toMatch(/^\d\d:\d\d$/);
    g().reject(g().inbox[1]!);
    expect(count(THANKS_ID)).toBe(1);
    expect(g().queued).not.toContain(THANKS_ID);
    g().retry();
    expect(count(THANKS_ID)).toBe(0);
    expect(g().stamps[THANKS_ID]).toBeUndefined();
  });

  it('property: ladder rules hold over random play', () => {
    fc.assert(
      fc.property(fc.array(op, { maxLength: 60 }), (ops) => {
        g().newShift();
        toAct2();
        let onAirReject = false;
        let due: Record<number, number> = {}; // level -> scheduled arrivals seen when exposure reached it
        let lastExposure = 0;
        for (const o of ops) {
          const s = g();
          if (s.phase !== 'desk') break;
          if (o.t === 'tick') g().tick(o.ms);
          else if (o.t === 'noise') g().noise();
          else if (o.t === 'rejectSlot') g().rejectSlot();
          else if (o.t === 'retry') {
            g().retry();
            due = {};
            lastExposure = g().exposure;
            continue;
          } else if (o.t === 'approve' || o.t === 'reject') {
            const id = s.inbox[o.i % Math.max(1, s.inbox.length)];
            if (id === undefined) continue;
            if (o.t === 'reject') {
              if ((s.act === 2 || s.act === 3) && s.inbox.includes(id)) onAirReject = true;
              g().reject(id);
            } else g().approve(id);
          }
          const n = g();
          for (const id of EXTRA) expect(count(id)).toBeLessThanOrEqual(1);
          for (let k = 1; k <= 5; k++) if (isSeen(n, `L${k}`)) expect(n.exposure).toBeGreaterThanOrEqual(k);
          if (isSeen(n, THANKS_ID)) expect(onAirReject).toBe(true);
          for (const id of EXTRA) {
            if (!isSeen(n, id)) continue;
            expect(n.stamps[id]).toMatch(/^\d\d:\d\d$/);
            expect(n.stamps[id]! <= clockStamp(n.clock)).toBe(true);
          }
          for (let k = lastExposure + 1; k <= Math.min(4, n.exposure); k++) if (!isSeen(n, `L${k}`)) due[k] = scheduledSeen();
          lastExposure = Math.max(lastExposure, n.exposure);
          if (n.act === 2 || n.act === 3) {
            for (const [k, c0] of Object.entries(due)) {
              if (!isSeen(n, `L${k}`) && scheduledSeen() >= c0 + 3) throw new Error(`L${k} later than 3 arrivals`);
            }
          } else due = {};
          if (n.ending === 'missing' && n.exposure >= 5) expect(n.aired).toContain('L5');
        }
      }),
      { numRuns: 150 },
    );
  });
});
