import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { useNoise } from '../../src/effects/useNoise';
import { useGame } from '../../src/state/store';
import { ECHO_DELAY_MS, ECHO_MAX_EVENTS, ECHO_PULSE_MS } from '../../src/data/timings';

let now = 0;
let rafQueue: FrameRequestCallback[] = [];
/** One frame: time moves for performance.now, for fake timers and for the rAF callbacks together. */
const frame = (ms = 16) => {
  now += ms;
  vi.advanceTimersByTime(ms);
  const q = rafQueue;
  rafQueue = [];
  q.forEach((cb) => cb(now));
};
const move = (x: number) => window.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: 0 }));
const down = () => window.dispatchEvent(new Event('pointerdown'));
function Mount() {
  useNoise();
  return null;
}

/** A fast sweep with a click every 160 ms for `ms`. */
function loudClicks(ms: number) {
  let x = 0;
  for (let t = 0; t < ms; t += 16) {
    x += 48;
    move(x);
    if (t % 160 === 0) down();
    frame();
  }
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  now = 1000;
  rafQueue = [];
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => rafQueue.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  window.matchMedia = (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  useGame.getState().newShift();
  useGame.getState().signIn();
  useGame.getState().jumpTo(2, 0);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockReduced(matches: boolean) {
  window.matchMedia = (() => ({ matches, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}

describe('broadcast delay (M3)', () => {
  it('input while the flood lock is on is not noise and is never replayed', () => {
    const echo = vi.fn();
    window.addEventListener('deadair:echo', echo);
    const noise = vi.spyOn(useGame.getState(), 'noise');
    render(<Mount />);
    useGame.getState().beginFlood();
    loudClicks(3000);
    for (let i = 0; i < 700; i++) frame();
    expect(noise).not.toHaveBeenCalled();
    expect(document.documentElement.dataset.vu).toBe('green');
    expect(echo).not.toHaveBeenCalled();
    expect(useGame.getState().echoes).toBe(0);
    window.removeEventListener('deadair:echo', echo);
  });

  it('reduced motion: the highlight stays on between events, one steady spell', () => {
    mockReduced(true);
    const states: (string | undefined)[] = [];
    render(<Mount />);
    for (let i = 0; i < 160; i++) {
      if (i % 6 === 0) down();
      frame();
    }
    for (let i = 0; i < 1400; i++) {
      frame();
      states.push(document.documentElement.dataset.echo);
    }
    const on = states.map((v) => v === 'on');
    const flips = on.filter((v, i) => i > 0 && v !== on[i - 1]).length;
    expect(on.some(Boolean)).toBe(true);
    expect(flips).toBeLessThanOrEqual(2); // up once, down once
  });

  it('replays red-spell clicks 7 s later as pulses and an echo event, and Theo posts one line', () => {
    const times: number[] = [];
    const lit: string[] = [];
    window.addEventListener('deadair:echo', () => {
      times.push(now);
      lit.push(document.documentElement.dataset.echo ?? '');
    });
    render(<Mount />);
    loudClicks(2600);
    const spellEnd = now;
    expect(times).toEqual([]);
    for (let i = 0; i < 700; i++) frame(); // 11 s of quiet
    expect(times.length).toBeGreaterThan(0);
    expect(times.length).toBeLessThanOrEqual(ECHO_MAX_EVENTS);
    expect(times[0]! - 1000).toBeGreaterThanOrEqual(ECHO_DELAY_MS);
    expect(times[0]!).toBeLessThan(spellEnd + ECHO_DELAY_MS);
    expect(lit.every((v) => v === 'on')).toBe(true);
    expect(document.documentElement.dataset.echo).toBeUndefined(); // pulses end
    expect(useGame.getState().echoes).toBe(1);
    expect(useGame.getState().echoLines).toBe(1);
    expect(ECHO_PULSE_MS).toBeLessThan(ECHO_DELAY_MS);
  });

  it('a calm desk replays nothing', () => {
    const echo = vi.fn();
    window.addEventListener('deadair:echo', echo);
    render(<Mount />);
    for (let i = 0; i < 700; i++) {
      if (i % 40 === 0) down();
      frame();
    }
    expect(echo).not.toHaveBeenCalled();
    window.removeEventListener('deadair:echo', echo);
  });

  it('leaving the on-air acts clears pending replays', () => {
    const echo = vi.fn();
    window.addEventListener('deadair:echo', echo);
    render(<Mount />);
    loudClicks(2600);
    useGame.setState({ phase: 'ending' });
    for (let i = 0; i < 700; i++) frame();
    expect(echo).not.toHaveBeenCalled();
    window.removeEventListener('deadair:echo', echo);
  });
});
