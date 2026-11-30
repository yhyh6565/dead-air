// All game-state numbers. Source: docs/game-design.md v5 (Arc, Pressure 1, Pressure 2).
// Clock unit: minutes after 01:00. 225 = 04:45.
export const CLOCK_END_MIN = 225;
export const EXPOSURE_MAX = 5;
export const NOISE_EXPOSURE_MAX = 2;

export const ACT1_LETTERS = 5;
export const ACT1_END_MIN = 60; // 02:00; Act 1 clock advances only per finished letter
export const ACT1_MIN_PER_LETTER = ACT1_END_MIN / ACT1_LETTERS; // 12

// Acts 2-4: clock range (minutes after 01:00), real duration, bar length (0 = no bar).
export const ACTS = {
  2: { startMin: 60, endMin: 120, realMs: 180_000, barMs: 25_000 },
  3: { startMin: 120, endMin: 210, realMs: 150_000, barMs: 20_000 },
  4: { startMin: 210, endMin: CLOCK_END_MIN, realMs: 60_000, barMs: 0 },
} as const;

export const PULL_BACK_CUTOFF_MS = 3_000; // reject on slot allowed only while barLeft > this
export const NOISE_RED_MS = 1_500; // VU red for more than this adds exposure
export const NOISE_AMBER_LEAD_MS = 1_000; // amber warns this long before red
export const POINTER_RED_PX_PER_S = 1_200;
export const CLICKS_RED_PER_S = 5;

// Arrivals: a letter enters the inbox when the clock reaches its sent time (src/state/schedule.ts).
// Fairness: before every bar end a careful player must have had a real letter long enough to read it.
export const READ_MS = 6_000; // game-design.md v5: a letter takes 4-6 s to read with hover
