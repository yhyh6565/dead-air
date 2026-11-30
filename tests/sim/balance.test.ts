// T22 balance by simulation: three scripted players drive the real store (no UI) through Acts 2-4,
// 100 ms per tick, 200 shifts each. The asserts are the balance targets (docs/game-design.md, Arc + careful-player check).
import { describe, expect, it } from 'vitest';
import { FINAL_LETTER } from '../../src/data/letters';
import { getLetter } from '../../src/data/lookup';
import { ACTS, READ_MS } from '../../src/data/timings';
import { useGame } from '../../src/state/store';

const g = () => useGame.getState();
const DT = 100;
const SHIFTS = 200;
const CAP_MS = 20 * 60_000; // safety stop; a shift is about 7.5 min

/** Small seeded PRNG (mulberry32) so every run gives the same numbers. */
function prng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface Policy {
  name: string;
  /** Read time per letter in ms (mean, +/- jitter). */
  readMs: number;
  jitterMs: number;
  /** Chance a decision is wrong. flipReal: also wrong on real letters. */
  error: number;
  flipReal: boolean;
  /** Act 4: also wrong on the 4B letter (approve it). */
  act4Error: boolean;
}
const CAREFUL: Policy = { name: 'careful', readMs: READ_MS, jitterMs: 1500, error: 0.05, flipReal: false, act4Error: false };
const RUSHED: Policy = { name: 'rushed', readMs: 1500, jitterMs: 0, error: 0.25, flipReal: true, act4Error: true };

interface Shift {
  ending: string;
  exposure: number;
  deadAir: number;
  firstDeadAirS: number | null;
  missedBars: number; // empty slot at a bar end while a usable real letter had waited >= READ_MS
  seconds: number;
}

function runShift(rand: () => number, mode: Policy | 'reckless'): Shift {
  g().newShift();
  g().jumpTo(2, 0);
  const seen = new Map<string, number>(); // inbox id -> sim ms first seen
  const read = new Set<string>();
  const heldReal = new Set<string>(); // read, real, slot was full: keep in the inbox
  let reading: { id: string; doneAt: number } | null = null;
  let t = 0;
  let firstDeadAir: number | null = null;
  let missedBars = 0;
  let lastDead = 0;

  while (g().phase === 'desk' && t < CAP_MS) {
    const s = g();
    for (const id of s.inbox) if (!seen.has(id)) seen.set(id, t);

    if (mode === 'reckless') {
      if (t % 1000 === 0 && s.inbox[0] !== undefined) g().approve(s.inbox[0]);
    } else if (s.act === 4) {
      if (s.rejected4B) g().signOut();
      else {
        reading ??= { id: FINAL_LETTER.id, doneAt: t + mode.readMs };
        if (t >= reading.doneAt) {
          if (mode.act4Error && rand() < mode.error) g().approve(FINAL_LETTER.id);
          else g().reject(FINAL_LETTER.id);
        }
      }
    } else {
      // Use a letter already known to be real the moment the slot is free.
      if (s.slot === null) {
        const id = s.inbox.find((x) => heldReal.has(x));
        if (id) g().approve(id);
      }
      if (reading && !g().inbox.includes(reading.id)) reading = null;
      if (reading && t >= reading.doneAt) {
        const id = reading.id;
        reading = null;
        read.add(id);
        const real = getLetter(id)?.kind === 'real';
        const wrong = rand() < mode.error && (real ? mode.flipReal : true);
        const approve = real !== wrong; // wrong flips the decision
        if (approve) {
          if (g().slot === null) g().approve(id);
          else if (real && !wrong) heldReal.add(id);
          else g().reject(id);
        } else if (real && !wrong) heldReal.add(id);
        else g().reject(id);
      }
      if (!reading) {
        const next = g().inbox.find((x) => !read.has(x));
        if (next) reading = { id: next, doneAt: t + Math.max(DT, mode.readMs + (rand() * 2 - 1) * mode.jitterMs) };
      }
    }

    // Bar end inside this tick with an empty slot: was a real letter usable?
    const b = g();
    if ((b.act === 2 || b.act === 3) && b.barLeft <= DT && b.slot === null) {
      const usable = b.inbox.some((x) => getLetter(x)?.kind === 'real' && t - (seen.get(x) ?? t) >= READ_MS);
      if (usable) missedBars++;
    }
    g().tick(DT);
    t += DT;
    const d = g().log.deadAirCount;
    if (d > lastDead && firstDeadAir === null) firstDeadAir = t / 1000;
    lastDead = d;
  }
  const f = g();
  return { ending: f.ending ?? 'none', exposure: f.exposure, deadAir: f.log.deadAirCount, firstDeadAirS: firstDeadAir, missedBars, seconds: t / 1000 };
}

const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const p90 = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length * 0.9)] ?? 0;
const share = (xs: Shift[], e: string) => xs.filter((x) => x.ending === e).length / xs.length;

function sim(mode: Policy | 'reckless', seed: number) {
  const rand = prng(seed);
  const shifts = Array.from({ length: SHIFTS }, () => runShift(rand, mode));
  const first = shifts.map((x) => x.firstDeadAirS).filter((x): x is number => x !== null);
  return {
    shifts,
    deadair: share(shifts, 'deadair'),
    home: share(shifts, 'home'),
    missing: share(shifts, 'missing'),
    expMean: mean(shifts.map((x) => x.exposure)),
    expP90: p90(shifts.map((x) => x.exposure)),
    deadAirMean: mean(shifts.map((x) => x.deadAir)),
    firstDeadAirS: first.length ? mean(first) : NaN,
    missedBars: mean(shifts.map((x) => x.missedBars)),
    seconds: mean(shifts.map((x) => x.seconds)),
  };
}

describe('balance: simulated players on the real store', () => {
  it('acts 2-4 add up to 7-8 minutes of real time', () => {
    const ms = ACTS[2].realMs + ACTS[3].realMs + ACTS[4].realMs;
    expect(ms).toBeGreaterThanOrEqual(7 * 60_000);
    expect(ms).toBeLessThanOrEqual(8 * 60_000);
  });

  it('careful, rushed and reckless players hit the targets', () => {
    const r = {
      careful: sim(CAREFUL, 1),
      rushed: sim(RUSHED, 2),
      reckless: sim('reckless', 3),
    };
    const pct = (x: number) => `${(x * 100).toFixed(0)}%`;
    const rows = Object.entries(r).map(([name, x]) => ({
      player: name,
      deadair: pct(x.deadair),
      home: pct(x.home),
      missing: pct(x.missing),
      expMean: x.expMean.toFixed(2),
      expP90: x.expP90,
      deadAirMean: x.deadAirMean.toFixed(2),
      firstDeadAirS: Number.isNaN(x.firstDeadAirS) ? '-' : x.firstDeadAirS.toFixed(0),
      missedBars: x.missedBars.toFixed(2),
      shiftS: x.seconds.toFixed(0),
    }));
    console.log(`Balance, ${SHIFTS} shifts per player\n${[Object.keys(rows[0]!).join('\t'), ...rows.map((x) => Object.values(x).join('\t'))].join('\n')}`);

    expect(r.careful.missing).toBeLessThanOrEqual(0.05);
    expect(r.careful.deadair + r.careful.home).toBeGreaterThanOrEqual(0.95);
    expect(r.careful.deadair).toBeGreaterThanOrEqual(0.4);
    expect(r.careful.missedBars).toBeLessThan(0.1);
    expect(r.rushed.missing).toBeGreaterThanOrEqual(0.3);
    expect(r.rushed.missing).toBeLessThanOrEqual(0.7);
    expect(r.reckless.missing).toBeGreaterThanOrEqual(0.95);
  }, 30_000); // ~2 s locally, up to ~9 s on GitHub runners; the 5 s default made CI flaky
});
