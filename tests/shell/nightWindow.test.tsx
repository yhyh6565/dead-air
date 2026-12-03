import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { NightWindow } from '../../src/ui/NightWindow';
import { readFileSync } from './eraCss';

afterEach(cleanup);
const css = readFileSync('src/ui/nightWindow.css');

describe('night window', () => {
  it('is one svg with role img and the given label, and no image element', () => {
    const { container } = render(<NightWindow label="A window at night." className="x" />);
    expect(container.querySelectorAll('svg')).toHaveLength(1);
    const svg = container.querySelector('svg');
    expect(svg?.getAttribute('role')).toBe('img');
    expect(svg?.getAttribute('aria-label')).toBe('A window at night.');
    expect(svg?.getAttribute('class')).toContain('x');
    expect(container.querySelector('image')).toBeNull();
    expect(container.textContent).toBe('');
  });

  it('renders identical markup twice', () => {
    const a = render(<NightWindow label="l" />).container.innerHTML;
    cleanup();
    expect(render(<NightWindow label="l" />).container.innerHTML).toBe(a);
  });

  it('has the person in the markup, hidden by default and shown only in era 3', () => {
    const { container } = render(<NightWindow label="l" />);
    expect(container.querySelector('.nw-person')).not.toBeNull();
    expect(css).toMatch(/\.night-window \.nw-person \{ display: none;/);
    expect(css).toMatch(/\.desktop\[data-era="3"\] \.night-window \.nw-person \{ display: inline; \}/);
    for (const e of [0, 1, 2]) expect(css).not.toMatch(new RegExp(`data-era="${e}"\\] \\.night-window \\.nw-person`));
  });

  it('animates only inside the no-preference media query', () => {
    const i = css.indexOf('@media (prefers-reduced-motion: no-preference)');
    expect(i).toBeGreaterThan(-1);
    expect(css.slice(0, i)).not.toMatch(/animation/);
    expect(css.slice(i)).toMatch(/nw-breathe/);
    expect(css.slice(i)).toMatch(/nw-tail/);
  });
});
