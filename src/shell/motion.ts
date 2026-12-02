// Window and Dock motion wears out with the desktop (docs/game-design.md 9.4). Durations are in ms and
// are also written to CSS (--mo-open, --mo-close), so the closing state and the keyframes agree.
import type { Era } from '../state/era';

export interface EraMotion {
  /** Time before the open animation starts (era 3 opens late). */
  openDelay: number;
  open: number;
  /** 0: the window goes at once. */
  close: number;
}

export const WINDOW_MOTION: Record<Era, EraMotion> = {
  0: { openDelay: 0, open: 200, close: 150 },
  1: { openDelay: 0, open: 120, close: 0 },
  2: { openDelay: 0, open: 300, close: 300 },
  3: { openDelay: 250, open: 250, close: 200 },
};

/** How long the Dock press state shows. Era 3 has none: it ignores some presses instead. */
export const PRESS_MS: Record<Era, number> = { 0: 300, 1: 160, 2: 400, 3: 0 };
export const IGNORE_EVERY = 5;
/** Page change: era 0 loading bar, era 1 wait cursor, era 2 line by line, era 3 half broken. */
export const PAGE_MS: Record<Era, number> = { 0: 400, 1: 400, 2: 400, 3: 300 };
/** Era 3 focus: every third bring-forward jitters for one frame. */
export const JITTER_EVERY = 3;
export const JITTER_MS = 50;

/** Dock items whose press era 3 may ignore. Desk and Chat never. */
export const canBeIgnored = (id: string) => id !== 'desk' && id !== 'chat';

let presses = 0;
/** True on every IGNORE_EVERY-th eligible press. The count is per session (module). */
export function ignoredPress(): boolean {
  presses += 1;
  return presses % IGNORE_EVERY === 0;
}
export const resetPresses = () => { presses = 0; };
