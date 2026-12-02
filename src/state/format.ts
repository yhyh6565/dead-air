// Clock and listener helpers shared by the menu bar and the Desk header (moved out of desk/TopBar.tsx).
import { LISTENER_BASE } from '../data/timings';

/** Live listener count: a slow drift over the clock, plus one per exposure. */
export const listeners = (clock: number, exposure: number) =>
  LISTENER_BASE + Math.round(9 * Math.sin(Math.floor(clock) / 6)) + exposure;

const pad = (n: number) => String(n).padStart(2, '0');

/** clock = minutes after 01:00. 225 gives 04:45. */
export const formatClock = (clock: number) => {
  const m = 60 + Math.floor(clock);
  return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
};

/** Menu-bar clock in minutes after 01:00: follows the shift clock, then runs 7 ahead, then stops at 04:45 (225). */
export const menuClockMin = (shift: number, exposure: number): number =>
  exposure <= 1 ? shift : exposure === 2 ? Math.min(shift + 7, 225) : 225;

/** Workstation clock before sign-in: 00:52 at boot, one minute per 20 s, held at 00:59. */
export const preludeClock = (elapsedMs: number): string =>
  `00:${pad(Math.min(59, 52 + Math.floor(elapsedMs / 20_000)))}`;
