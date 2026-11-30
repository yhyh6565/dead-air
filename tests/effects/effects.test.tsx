import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Profiler, useRef } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { usePointerVars } from '../../src/effects/usePointerVars';
import { useReducedMotion } from '../../src/effects/useReducedMotion';
import { RevealLine } from '../../src/effects/RevealLine';

let rafQueue: FrameRequestCallback[] = [];
const flushRaf = () => {
  const q = rafQueue;
  rafQueue = [];
  q.forEach((cb) => cb(0));
};

function mockMatchMedia(matches: boolean) {
  const listeners = new Set<() => void>();
  const mq = {
    matches,
    addEventListener: (_: string, cb: () => void) => listeners.add(cb),
    removeEventListener: (_: string, cb: () => void) => listeners.delete(cb),
  };
  vi.stubGlobal('matchMedia', () => mq);
  window.matchMedia = (() => mq) as unknown as typeof window.matchMedia;
  return {
    set(v: boolean) {
      mq.matches = v;
      listeners.forEach((cb) => cb());
    },
  };
}

beforeEach(() => {
  rafQueue = [];
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => rafQueue.push(cb));
  vi.stubGlobal('cancelAnimationFrame', () => {});
  mockMatchMedia(false);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('usePointerVars', () => {
  it('sets --mx/--my in rAF and does not re-render on 100 moves', () => {
    const renders = { n: 0 };
    function Probe() {
      renders.n++;
      const ref = useRef<HTMLDivElement>(null);
      usePointerVars(ref);
      return <div ref={ref} data-testid="p" />;
    }
    render(<Probe />);
    const el = screen.getByTestId('p');
    for (let i = 1; i <= 100; i++) fireEvent.pointerMove(el, { clientX: i, clientY: i * 2 });
    expect(el.style.getPropertyValue('--mx')).toBe(''); // not written until the frame
    flushRaf();
    expect(el.style.getPropertyValue('--mx')).toBe('100px');
    expect(el.style.getPropertyValue('--my')).toBe('200px');
    expect(renders.n).toBe(1);
  });
});

describe('useReducedMotion', () => {
  it('reads the query and follows changes', () => {
    const mm = mockMatchMedia(true);
    function Probe() {
      return <span data-testid="r">{String(useReducedMotion())}</span>;
    }
    render(<Probe />);
    expect(screen.getByTestId('r').textContent).toBe('true');
    act(() => mm.set(false));
    expect(screen.getByTestId('r').textContent).toBe('false');
  });
});

describe('RevealLine', () => {
  it('renders both layers; keeps one render across 100 pointer moves', () => {
    const onRender = vi.fn();
    render(
      <Profiler id="r" onRender={onRender}>
        <RevealLine id="l1" surface="Dear Sam" hidden="Run" />
      </Profiler>,
    );
    const el = screen.getByText('Dear Sam').parentElement!;
    for (let i = 0; i < 100; i++) fireEvent.pointerMove(el, { clientX: i, clientY: i });
    flushRaf();
    expect(onRender).toHaveBeenCalledTimes(1);
    expect(el.style.getPropertyValue('--mx')).toBe('99px');
    expect(screen.getByText('Run')).toBeTruthy();
  });

  it('keyboard focus is possible and fires onReveal once across focus + hover', () => {
    const onReveal = vi.fn();
    render(<RevealLine id="l1" surface="Dear Sam" hidden="Run" onReveal={onReveal} />);
    const el = screen.getByText('Dear Sam').parentElement!;
    expect(el.tabIndex).toBe(0);
    act(() => el.focus());
    expect(document.activeElement).toBe(el);
    fireEvent.pointerEnter(el);
    fireEvent.focus(el);
    act(() => el.blur());
    act(() => el.focus());
    expect(onReveal).toHaveBeenCalledTimes(1);
  });

  it('marks reduced motion so CSS swaps instantly without transition', () => {
    mockMatchMedia(true);
    render(<RevealLine id="l1" surface="a" hidden="b" />);
    expect(screen.getByText('a').parentElement!.getAttribute('data-reduced')).toBe('true');
  });

  it('has no reduced flag by default', () => {
    render(<RevealLine id="l1" surface="a" hidden="b" />);
    expect(screen.getByText('a').parentElement!.hasAttribute('data-reduced')).toBe(false);
  });
});
