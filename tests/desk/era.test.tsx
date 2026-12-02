import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import fc from 'fast-check';
import { eraCss as css } from '../shell/eraCss';
import { eraFor } from '../../src/state/era';
import { Desktop } from '../../src/shell/Desktop';
import { useGame } from '../../src/state/store';
import { reset } from '../shell/helpers';

beforeEach(() => { vi.stubGlobal('requestAnimationFrame', () => 1); vi.stubGlobal('cancelAnimationFrame', () => {}); reset(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); delete (window as { matchMedia?: unknown }).matchMedia; });


describe('era decay', () => {
  it('never moves forward as exposure rises, and stays within 0..3', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 5 }), (e) => {
      const a = eraFor(e);
      return a >= 0 && a <= 3 && eraFor(e + 1) >= a;
    }));
    expect([0, 1, 2, 3, 4].map(eraFor)).toEqual([0, 1, 2, 3, 3]);
  });

  it('the desktop root shows the era for its exposure and breaks when it falls', () => {
    useGame.getState().jumpTo(2, 0);
    const { container } = render(<Desktop />);
    const root = container.querySelector('[data-desktop]') as HTMLElement;
    expect(root.dataset.era).toBe('0');
    expect(root.dataset.glitch).toBeUndefined();
    act(() => useGame.setState({ exposure: 1 }));
    expect(root.dataset.era).toBe('1');
    expect(root.dataset.glitch).toBe('true');
  });

  it('no break under reduced motion, but the era still swaps', () => {
    window.matchMedia = (() => ({ matches: true, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    useGame.getState().jumpTo(2, 0);
    const { container } = render(<Desktop />);
    const root = container.querySelector('[data-desktop]') as HTMLElement;
    act(() => useGame.setState({ exposure: 2 }));
    expect(root.dataset.era).toBe('2');
    expect(root.dataset.glitch).toBeUndefined();
  });

  it.each(['0', '1', '2', '3'])('era %s sets the full token set and the shell tokens on the root', (n) => {
    const block = css.slice(css.indexOf(`.desktop[data-era="${n}"] {`)).split('\n}')[0]!;
    for (const t of ['bg', 'surface', 'raised', 'border', 'border-strong', 'text', 'text-muted', 'accent-onair', 'on-accent', 'accent-focus', 'danger-subtle', 'ok-subtle']) {
      expect(block, `--color-${t}`).toContain(`--color-${t}:`);
    }
    for (const t of ['menubar-bg', 'title-bg', 'title-fg', 'title-off-bg', 'title-off-fg', 'button', 'dock-bg', 'wall']) {
      expect(block, `--shell-${t}`).toContain(`--shell-${t}:`);
    }
  });

  it('blur is used only on the menu bar and the Dock, and only in era 0', () => {
    const lines = css.split('\n').filter((l: string) => l.includes('backdrop-filter') && !l.includes('-webkit-backdrop-filter: blur(14px); }') || l.includes('backdrop-filter: blur'));
    for (const l of lines) expect(l).toMatch(/data-era="0"\] \.(menubar|dock)/);
  });

  it('the old .desk era tokens are gone from the shell: it styles only the desktop root', () => {
    expect(css).not.toMatch(/\.desk\[data-era/);
  });
});
