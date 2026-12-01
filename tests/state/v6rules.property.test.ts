import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { CONTAMINATION, COLLEAGUES, type Colleague } from '../../src/data/contamination';
import type { Letter } from '../../src/data/types';
import { CONTAM_DELAY_MS, CONTAM_GONE_MS, CONTAM_SPAN_MS, ECHO_DELAY_MS, ECHO_MAX_EVENTS, ECHO_MAX_SPAN_MS, FLOOD_MAX } from '../../src/data/timings';
import { burstGone, burstShown, cycleChars, echoPlan, floodText, nextContaminated } from '../../src/state/rules';
import { floodString } from '../../src/effects/flood';

const letter = (hidden: string | undefined, kind: Letter['kind'] = 'wrong'): Letter => ({
  id: 'A2-x', act: 2, kind, sender: 's', sentAt: '02:00', sentFrom: 'f', rules: [],
  lines: [{ id: 'A2-x-1', text: 'a' }, { id: 'A2-x-2', text: 'b', hidden }],
});

describe('M1 contamination order', () => {
  it('picks Dana, then Theo, then nobody; never repeats; never Vic', () => {
    fc.assert(fc.property(fc.subarray([...COLLEAGUES]), (taken) => {
      const next = nextContaminated(taken);
      if (next !== null) {
        expect(taken).not.toContain(next);
        expect(COLLEAGUES).toContain(next);
      } else expect(taken.length).toBe(COLLEAGUES.length);
    }));
    expect(nextContaminated([])).toBe('Dana');
    expect(nextContaminated(['Dana'])).toBe('Theo');
    expect(nextContaminated(['Dana', 'Theo'])).toBeNull();
  });

  it('burst count never goes down, starts after the delay and reaches n', () => {
    fc.assert(fc.property(fc.integer({ min: 1, max: 8 }), fc.array(fc.integer({ min: 0, max: 20_000 }), { maxLength: 20 }), (n, ts) => {
      const sorted = [...ts].sort((a, b) => a - b);
      let prev = 0;
      for (const t of sorted) {
        const k = burstShown(t, n);
        expect(k).toBeGreaterThanOrEqual(prev);
        expect(k).toBeLessThanOrEqual(n);
        if (t < CONTAM_DELAY_MS) expect(k).toBe(0);
        prev = k;
      }
      expect(burstShown(CONTAM_DELAY_MS + CONTAM_SPAN_MS, n)).toBe(n);
    }));
  });

  it('deactivates only after the last line and the grace period', () => {
    expect(burstGone(CONTAM_DELAY_MS + CONTAM_SPAN_MS)).toBe(false);
    expect(burstGone(CONTAM_DELAY_MS + CONTAM_SPAN_MS + CONTAM_GONE_MS)).toBe(true);
  });

  it('every burst has 4-6 lines, ends on the intact normal line, and has no exclamation marks', () => {
    for (const who of COLLEAGUES as readonly Colleague[]) {
      const c = CONTAMINATION[who];
      expect(c.burst.length).toBeGreaterThanOrEqual(4);
      expect(c.burst.length).toBeLessThanOrEqual(6);
      expect(c.burst.at(-1)).toBe(c.normal);
      for (const l of c.burst) expect(l).not.toContain('!');
    }
  });
});

describe('M2 flood rules', () => {
  it('floods only for an unrevealed hidden line, below the cap, never the 4B letter', () => {
    fc.assert(fc.property(fc.boolean(), fc.integer({ min: 0, max: 6 }), fc.boolean(), (seen, count, final) => {
      const r = floodText(letter('I was not asleep.', final ? 'final' : 'wrong'), seen ? { 'A2-x-2': true } : {}, count);
      expect(r !== null).toBe(!seen && !final && count < FLOOD_MAX);
    }));
    expect(floodText(letter(undefined), {}, 0)).toBeNull();
    expect(floodText(undefined, {}, 0)).toBeNull();
  });

  it('the cycle repeats the hidden line without spaces, in order', () => {
    fc.assert(fc.property(fc.string({ minLength: 1, maxLength: 30 }).filter((s) => /\S/.test(s)), fc.nat(200), fc.nat(60), (h, from, n) => {
      const src = h.replace(/\s+/g, '');
      const out = cycleChars(h, from, n);
      expect(out).toHaveLength(n);
      for (let i = 0; i < n; i++) expect(out[i]).toBe(src[(from + i) % src.length]);
    }));
    expect(cycleChars('I was not asleep. I watched it ring.', 0, 20)).toBe('Iwasnotasleep.Iwatch');
  });

  it('floodString keeps spaces and length, and replaces every non-space character', () => {
    fc.assert(fc.property(fc.string({ maxLength: 40 }), (orig) => {
      const out = floodString(orig, 'Iwas', 3);
      expect(out).toHaveLength(orig.length);
      for (let i = 0; i < orig.length; i++) if (/\s/.test(orig[i]!)) expect(out[i]).toBe(orig[i]);
    }));
    expect(floodString('ab cd', 'xyz', 0)).toBe('xy zx');
    expect(floodString('ab cd', 'xyz', 0, 3)).toBe('xy zd');
  });
});

describe('M3 echo plan', () => {
  it('is sorted, delayed by exactly 7 s, and capped', () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: -500, max: 9_000 }), { maxLength: 40 }), (offs) => {
      const plan = echoPlan(offs);
      expect(plan.length).toBeLessThanOrEqual(ECHO_MAX_EVENTS);
      expect([...plan].sort((a, b) => a - b)).toEqual(plan);
      for (const t of plan) {
        expect(t).toBeGreaterThanOrEqual(ECHO_DELAY_MS);
        expect(t).toBeLessThanOrEqual(ECHO_DELAY_MS + ECHO_MAX_SPAN_MS);
      }
    }));
    expect(echoPlan([100])).toEqual([100 + ECHO_DELAY_MS]);
  });
});
