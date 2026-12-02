// The one requestAnimationFrame loop that drives the store clock. Several callers share it:
// the first starts the loop, the last to stop cancels it. A second caller never ticks twice.
import { useGame } from './store';

let refs = 0;
let frameId = 0;

export function startTicker(): () => void {
  refs += 1;
  if (refs === 1) {
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(now - last, 250); // a background tab must not jump the clock
      last = now;
      useGame.getState().tick(dt);
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
  }
  let stopped = false;
  return () => {
    if (stopped) return;
    stopped = true;
    refs -= 1;
    if (refs === 0) cancelAnimationFrame(frameId);
  };
}
