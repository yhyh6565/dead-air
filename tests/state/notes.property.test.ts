import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { NOTES } from '../../src/data/notes';
import { notesDue, type NoteSignals } from '../../src/state/notes';
import type { NoteId } from '../../src/state/desktopTypes';

const none = new Set<NoteId>();
const base: NoteSignals = { phase: 'desk', clock: 0, exposure: 0, deskCode: 7, deadAir: 0, loud: 0, echo: 0, flood: 0, wrongAired: 0, scrollUp: 0 };

const signals = fc.record({
  phase: fc.constantFrom('public', 'hr', 'signin', 'desk', 'ending') as fc.Arbitrary<NoteSignals['phase']>,
  clock: fc.integer({ min: 0, max: 225 }),
  exposure: fc.integer({ min: 0, max: 5 }),
  deskCode: fc.integer({ min: 7, max: 12 }),
  deadAir: fc.integer({ min: 0, max: 5 }),
  loud: fc.integer({ min: 0, max: 5 }),
  echo: fc.integer({ min: 0, max: 3 }),
  flood: fc.integer({ min: 0, max: 3 }),
  wrongAired: fc.integer({ min: 0, max: 5 }),
  scrollUp: fc.integer({ min: 0, max: 8 }),
});
const order = NOTES.map((n) => n.id);

describe('notesDue', () => {
  it('N1: monotone in counters and clock', () => {
    fc.assert(
      fc.property(signals, signals, (a, b) => {
        const hi: NoteSignals = {
          phase: 'desk', deskCode: a.deskCode,
          clock: Math.max(a.clock, b.clock), exposure: Math.max(a.exposure, b.exposure), deadAir: Math.max(a.deadAir, b.deadAir),
          loud: Math.max(a.loud, b.loud), echo: Math.max(a.echo, b.echo), flood: Math.max(a.flood, b.flood),
          wrongAired: Math.max(a.wrongAired, b.wrongAired), scrollUp: Math.max(a.scrollUp, b.scrollUp),
        };
        const lo = notesDue({ ...a, phase: 'desk' }, none);
        const up = notesDue(hi, none);
        for (const id of lo) expect(up).toContain(id);
      }),
    );
  });

  it('N2: by 03:40 nd01 to nd05 are all due (and nd06 never)', () => {
    fc.assert(
      fc.property(signals, fc.integer({ min: 160, max: 225 }), (s, clock) => {
        const due = notesDue({ ...s, phase: 'desk', clock, deskCode: 7 }, none);
        for (const id of ['nd01', 'nd02', 'nd03', 'nd04', 'nd05'] as NoteId[]) expect(due).toContain(id);
        expect(due).not.toContain('nd06');
      }),
    );
  });

  it('N3: nothing outside the desk phase', () => {
    fc.assert(
      fc.property(signals, (s) => {
        if (s.phase !== 'desk') expect(notesDue(s, none)).toEqual([]);
      }),
    );
  });

  it('N4: unlocked ids are never returned; applying the result twice gives nothing', () => {
    fc.assert(
      fc.property(signals, (s) => {
        const sig = { ...s, phase: 'desk' as const };
        const first = notesDue(sig, none);
        expect(notesDue(sig, new Set(first))).toEqual([]);
        for (const id of first) expect(notesDue(sig, new Set([id]))).not.toContain(id);
      }),
    );
  });

  it('N5: quiet start has nothing due', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 74 }), (clock) => {
        expect(notesDue({ ...base, clock }, none)).toEqual([]);
      }),
    );
  });

  it('N6: nd07 is due exactly when the desk code is 8 or more', () => {
    fc.assert(
      fc.property(signals, (s) => {
        const due = notesDue({ ...s, phase: 'desk' }, none);
        expect(due.includes('nd07')).toBe(s.deskCode >= 8);
      }),
    );
  });

  it('N7: events beat the clock', () => {
    const at = (p: Partial<NoteSignals>) => notesDue({ ...base, ...p }, none);
    expect(at({ loud: 1 })).toEqual(['nd05']);
    expect(at({ echo: 1 })).toEqual(['nd05']);
    expect(at({ flood: 1 })).toEqual(['nd02']);
    expect(at({ wrongAired: 1 })).toEqual(['nd02']);
    expect(at({ scrollUp: 1 })).toEqual([]);
    expect(at({ scrollUp: 2 })).toEqual(['nd04']);
    expect(at({ deadAir: 3 })).toEqual([]);
    expect(at({ exposure: 1 })).toEqual(['nd03']);
    expect(at({ exposure: 2 })).toEqual(['nd01', 'nd03']);
  });

  it('N8: sorted in NOTES order, no duplicates, never nd06', () => {
    fc.assert(
      fc.property(signals, (s) => {
        const due = notesDue({ ...s, phase: 'desk' }, none);
        expect(new Set(due).size).toBe(due.length);
        expect(due).not.toContain('nd06');
        const idx = due.map((id) => order.indexOf(id));
        expect([...idx].sort((x, y) => x - y)).toEqual(idx);
      }),
    );
  });

  it('metadata: nd04 clock trigger is at least 10 shift minutes before 03:50', () => {
    const nd04 = NOTES.find((n) => n.id === 'nd04')!;
    const clocks = nd04.triggers.flatMap((t) => (t.kind === 'clock' ? [t.min] : []));
    expect(Math.min(...clocks)).toBeLessThanOrEqual(160);
  });
});
