import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Wallpaper } from '../../src/shell/Wallpaper';
import { buildScene, type Kind } from '../../src/shell/wallpaperScene';
import { useGame } from '../../src/state/store';
import { readFileSync } from './eraCss';

beforeEach(() => useGame.getState().newShift());
afterEach(cleanup);

const at = (exposure: number) => {
  useGame.setState({ exposure });
  return render(<Wallpaper />);
};
const scaleOf = (c: HTMLElement) => Number(/scale\(([\d.]+)\)/.exec(c.querySelector('[data-wp="flats"]')?.getAttribute('transform') ?? '')?.[1] ?? 1);

describe('wallpaper', () => {
  it('builds the same path data every time, for every kind', () => {
    for (const k of ['smooth', 'snap', 'rough'] as Kind[]) {
      const a = JSON.stringify(buildScene(k));
      expect(JSON.stringify(buildScene(k))).toBe(a);
    }
    expect(buildScene('rough').hillLine).not.toBe(buildScene('smooth').hillLine);
  });

  it('renders identical markup twice', () => {
    const a = at(2).container.innerHTML;
    cleanup();
    expect(at(2).container.innerHTML).toBe(a);
  });

  it.each([0, 1, 2])('has exactly one lit window, not enlarged, in era %i', (e) => {
    const { container } = at(e);
    expect(container.querySelectorAll('[data-lit="true"]')).toHaveLength(1);
    expect(scaleOf(container)).toBe(1);
  });

  it('enlarges the 4B window group in era 3 and puts a person and a cat in it', () => {
    const { container } = at(3);
    expect(scaleOf(container)).toBeGreaterThan(3);
    expect(container.querySelectorAll('[data-lit="true"]')).toHaveLength(1);
    expect(container.querySelector('[data-lit="true"] ellipse')).not.toBeNull();
  });

  it.each([0, 1, 2, 3])('uses no image element and is hidden from assistive tech (era %i)', (e) => {
    const { container } = at(e);
    expect(container.querySelector('image')).toBeNull();
    expect(container.querySelector('.wallpaper')?.getAttribute('aria-hidden')).toBe('true');
    expect(container.querySelector('[data-wp="tower"]')).not.toBeNull();
  });

  it('animates only inside the no-preference media query', () => {
    const css = readFileSync('src/shell/wallpaper.css');
    const i = css.indexOf('@media (prefers-reduced-motion: no-preference)');
    expect(i).toBeGreaterThan(-1);
    expect(css.slice(0, i)).not.toMatch(/animation/);
    expect(css.slice(i)).toMatch(/wp-blink/);
  });
});
