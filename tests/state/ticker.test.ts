import { afterEach, describe, expect, it, vi } from 'vitest';
import { startTicker } from '../../src/state/ticker';
import { useGame } from '../../src/state/store';

afterEach(() => vi.restoreAllMocks());

describe('startTicker', () => {
  it('two callers share one loop and the last stop cancels it', () => {
    let cb: FrameRequestCallback = () => {};
    const raf = vi.spyOn(globalThis, 'requestAnimationFrame').mockImplementation((f) => { cb = f; return 1; });
    const cancel = vi.spyOn(globalThis, 'cancelAnimationFrame').mockImplementation(() => {});
    const tick = vi.spyOn(useGame.getState(), 'tick').mockImplementation(() => {});
    useGame.setState({ tick });
    const a = startTicker();
    const b = startTicker();
    expect(raf).toHaveBeenCalledTimes(1);
    cb(performance.now() + 16);
    expect(tick).toHaveBeenCalledTimes(1);
    a();
    expect(cancel).not.toHaveBeenCalled();
    a(); // a second stop of the same handle does nothing
    expect(cancel).not.toHaveBeenCalled();
    b();
    expect(cancel).toHaveBeenCalledTimes(1);
  });
});
