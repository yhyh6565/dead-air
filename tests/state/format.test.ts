import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { formatClock, listeners, menuClockMin, preludeClock } from '../../src/state/format';
import { LISTENER_BASE } from '../../src/data/timings';

describe('format', () => {
  it('formatClock maps minutes after 01:00', () => {
    expect(formatClock(0)).toBe('01:00');
    expect(formatClock(75)).toBe('02:15');
    expect(formatClock(225)).toBe('04:45');
  });

  it('listeners rises by one per exposure and stays near the base', () => {
    for (let c = 0; c <= 225; c++) {
      expect(listeners(c, 1)).toBe(listeners(c, 0) + 1);
      expect(Math.abs(listeners(c, 0) - LISTENER_BASE)).toBeLessThanOrEqual(9);
    }
  });

  it('M1: menuClockMin follows the shift clock at exposure 0 and 1, never below it, never past 225, non-decreasing', () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 225 }), fc.integer({ min: 0, max: 5 }), (c, e) => {
        const m = menuClockMin(c, e);
        expect(m).toBeGreaterThanOrEqual(c);
        expect(m).toBeLessThanOrEqual(225);
        if (e <= 1) expect(m).toBe(c);
        expect(menuClockMin(Math.min(c + 1, 225), e)).toBeGreaterThanOrEqual(m);
        expect(menuClockMin(c, e + 1)).toBeGreaterThanOrEqual(m);
      }),
    );
  });

  it('M1: exposure 2 runs 7 ahead, exposure 3 and up reads 04:45', () => {
    expect(menuClockMin(100, 2)).toBe(107);
    expect(menuClockMin(0, 3)).toBe(225);
    expect(formatClock(menuClockMin(60, 4))).toBe('04:45');
  });

  it('M2: preludeClock is non-decreasing and never past 00:59', () => {
    expect(preludeClock(0)).toBe('00:52');
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 3_600_000 }), fc.integer({ min: 0, max: 100_000 }), (t, d) => {
        expect(preludeClock(t + d) >= preludeClock(t)).toBe(true);
        expect(preludeClock(t) <= '00:59').toBe(true);
      }),
    );
  });
});
