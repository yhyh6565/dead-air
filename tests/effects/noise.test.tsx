import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Profiler } from 'react';
import { cleanup, render } from '@testing-library/react';
import { useNoise } from '../../src/effects/useNoise';
import { BreakText } from '../../src/effects/BreakText';
import { RevealLine } from '../../src/effects/RevealLine';
import { useGame } from '../../src/state/store';

let now = 0;
let rafQueue: FrameRequestCallback[] = [];
const frame = (ms = 16) => {
  now += ms;
  const q = rafQueue;
  rafQueue = [];
  q.forEach((cb) => cb(now));
};
const move = (x: number) => window.dispatchEvent(new MouseEvent('pointermove', { clientX: x, clientY: 0 }));
const vu = () => document.documentElement.dataset.vu;

function Mount() {
  useNoise();
  return null;
}
function mockReduced(matches: boolean) {
  window.matchMedia = (() => ({ matches, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
}

beforeEach(() => {
  now = 1000;
  rafQueue = [];
  vi.spyOn(performance, 'now').mockImplementation(() => now);
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => rafQueue.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  mockReduced(false);
  useGame.getState().signIn();
  useGame.getState().jumpTo(2, 0);
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

/** Fast sweep: ~3000 px/s for `ms`. */
function sweep(ms: number) {
  let x = 0;
  for (let t = 0; t < ms; t += 16) {
    x += 48;
    move(x);
    frame();
  }
}

describe('useNoise', () => {
  it('slow hover stays green and never calls noise()', () => {
    const noise = vi.spyOn(useGame.getState(), 'noise');
    render(<Mount />);
    let x = 0;
    for (let i = 0; i < 300; i++) {
      x += 2; // ~125 px/s
      move(x);
      frame();
    }
    expect(vu()).toBe('green');
    expect(noise).not.toHaveBeenCalled();
  });

  it('a >1.5 s fast sweep calls noise() once; a second spell needs green first', () => {
    const noise = vi.spyOn(useGame.getState(), 'noise');
    const loud = vi.fn();
    window.addEventListener('deadair:loud', loud);
    render(<Mount />);
    sweep(1000);
    expect(vu()).toBe('amber');
    sweep(1500);
    expect(vu()).toBe('red');
    sweep(1000);
    expect(noise).toHaveBeenCalledTimes(1);
    expect(loud).toHaveBeenCalledTimes(1);
    window.removeEventListener('deadair:loud', loud);
    // quiet: back to green, then a new spell counts again
    for (let i = 0; i < 20; i++) frame();
    expect(vu()).toBe('green');
    sweep(2000);
    expect(noise).toHaveBeenCalledTimes(2);
  });

  it('reduced motion ignores pointer speed but clicks still count', () => {
    mockReduced(true);
    const noise = vi.spyOn(useGame.getState(), 'noise');
    render(<Mount />);
    sweep(3000);
    expect(vu()).toBe('green');
    for (let t = 0; t < 3000; t += 16) {
      if (t % 96 === 0) window.dispatchEvent(new MouseEvent('pointerdown'));
      frame();
    }
    expect(vu()).toBe('red');
    expect(noise).toHaveBeenCalledTimes(1);
  });

  it('is inactive outside acts 2-3 and does not render per move', () => {
    useGame.getState().jumpTo(1, 0);
    const onRender = vi.fn();
    render(<Profiler id="n" onRender={onRender}><Mount /></Profiler>);
    sweep(2000);
    expect(vu()).toBe('green');
    useGame.getState().jumpTo(2, 0);
    sweep(2000);
    expect(onRender).toHaveBeenCalledTimes(1);
  });
});

describe('BreakText', () => {
  it('wraps at most 200 characters in letter spans', () => {
    const { container } = render(<BreakText text={'ab '.repeat(150)} />);
    const n = container.querySelectorAll('.break-letter').length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(200);
    expect(container.textContent).toBe('ab '.repeat(150));
  });
  it('respects a smaller limit', () => {
    const { container } = render(<BreakText text="abcdefgh" limit={3} />);
    expect(container.querySelectorAll('.break-letter').length).toBe(3);
  });
  it('does not break under reduced motion', () => {
    mockReduced(true);
    const { container } = render(<BreakText text="hello world" />);
    expect(container.querySelectorAll('.break-letter').length).toBe(0);
    expect(container.textContent).toBe('hello world');
  });
});

describe('RevealLine long hidden text', () => {
  it('stacks both layers in one grid cell so the box fits the longer text', async () => {
    // vitest blanks CSS imports and the repo has no @types/node, so read the file through a typed dynamic import
    const fs = (await import(/* @vite-ignore */ 'node:fs' as string)) as { readFileSync(p: string, e: string): string };
    const css = fs.readFileSync('src/effects/effects.css', 'utf8');
    expect(css.length).toBeGreaterThan(100);
    const rule = (sel: string) => css.match(new RegExp(`${sel.replace('.', '\\.')}\\s*\\{([^}]*)\\}`))![1]!;
    expect(rule('.reveal-line')).toContain('inline-grid');
    expect(rule('.reveal-line__surface')).toContain('grid-area: 1 / 1');
    expect(rule('.reveal-line__hidden')).toContain('grid-area: 1 / 1');
    expect(rule('.reveal-line__hidden')).not.toContain('absolute');
    const { container } = render(<RevealLine id="x" surface="Short" hidden="I will ask for a song. This is long." />);
    expect(container.querySelector('.reveal-line__hidden')!.textContent).toBe('I will ask for a song. This is long.');
  });
});
