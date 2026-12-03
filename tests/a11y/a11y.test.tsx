import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { eraCss as css } from '../shell/eraCss';
import { Shell, reset } from '../shell/helpers';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { WINDOW_IDS } from '../../src/shell/layout';
import { APP_NAME, SHELL } from '../../src/shell/labels';

beforeEach(() => { vi.stubGlobal('requestAnimationFrame', () => 1); vi.stubGlobal('cancelAnimationFrame', () => {}); reset(); useGame.getState().signIn(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('a11y: the desktop shell', () => {
  it('the skip link is first, then the menu bar, the Dock, then the windows in fixed order', () => {
    WINDOW_IDS.forEach((id) => useDesktop.getState().openWindow(id));
    const { container } = render(<Shell />);
    const tabbable = [...container.querySelectorAll<HTMLElement>('a[href], button:not([tabindex="-1"]), [tabindex="0"]')].filter((e) => !e.closest('[inert]'));
    expect(tabbable[0]!.className).toBe('skip-link');
    const at = (sel: string) => tabbable.findIndex((e) => e.matches(sel));
    expect(at('.menubar__sound')).toBeGreaterThan(0);
    expect(at('.menubar__sound')).toBeLessThan(at('.dock__item'));
    expect(at('.dock__item')).toBeLessThan(at('.wframe__close'));
    const bodies = [...container.querySelectorAll<HTMLElement>('[data-window]')].map((e) => e.dataset.window);
    expect(bodies).toEqual(['desk', 'chat', 'notes', 'mail', 'files', 'browser', 'browser2']);
  });

  it('has a banner landmark, a named toolbar and a labelled region per window', () => {
    WINDOW_IDS.forEach((id) => useDesktop.getState().openWindow(id));
    render(<Shell />);
    expect(screen.getByRole('banner')).toBeTruthy();
    expect(screen.getByRole('toolbar', { name: 'Dock' })).toBeTruthy();
    for (const id of WINDOW_IDS) expect(document.querySelector(`[data-window="${id}"]`)!.getAttribute('aria-label')).toMatch(new RegExp(id === 'desk' ? '^Studio B' : `^${APP_NAME[id]}`));
    expect(screen.getAllByRole('button', { name: 'Close' })).toHaveLength(WINDOW_IDS.length);
  });

  it('every Dock item has a text name', () => {
    render(<Shell />);
    for (const b of document.querySelectorAll('.dock__item')) expect(b.textContent!.trim().length).toBeGreaterThan(0);
  });

  it('the skip link moves focus to the Desk', async () => {
    useDesktop.getState().openWindow('desk');
    render(<Shell />);
    fireEvent.click(screen.getByText(SHELL.skipDesk));
    await Promise.resolve();
    expect(document.activeElement).toBe(document.querySelector('[data-window="desk"]'));
  });

  it('shell words follow the copy rules: no banned words, no exclamation marks', () => {
    const words = JSON.stringify([SHELL, APP_NAME]);
    expect(words).not.toMatch(/\b(player|level|game|retry|click|save|exposure|quota|segment|act)\b/i);
    expect(words).not.toContain('!');
  });
});

// Contrast of the pairs every era must keep readable (4.5:1 for text), read straight from src/shell/era.css.
const lum = (hex: string) => {
  const ch = (i: number) => { const c = parseInt(hex.slice(i, i + 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * ch(1) + 0.7152 * ch(3) + 0.0722 * ch(5);
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x! + 0.05) / (y! + 0.05); };
const tokens = (era: string): Record<string, string> => {
  const block = css.slice(css.indexOf(`.desktop[data-era="${era}"] {`)).split('\n}')[0]!;
  return Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[0-9a-f]{6})\s*;/gi)].map((m) => [m[1]!, m[2]!]));
};

describe('a11y: contrast in every era', () => {
  it.each(['0', '1', '2', '3'])('era %s: text pairs reach 4.5:1', (era) => {
    const t = tokens(era);
    const pairs: [string, string][] = [
      ['color-text', 'color-surface'], ['color-text', 'color-raised'],
      ['color-text-muted', 'color-surface'], ['color-text-muted', 'color-raised'],
      ['color-on-accent', 'color-accent-onair'], ['shell-title-fg', 'shell-title-bg'], ['shell-title-off-fg', 'shell-title-off-bg']
    ];
    for (const [a, b] of pairs) {
      if (!t[a] || !t[b]) continue; // menu bar and Dock may be translucent in era 0
      expect(ratio(t[a], t[b]), `${a} on ${b}`).toBeGreaterThanOrEqual(4.5);
    }
  });
  it('control outlines reach 3:1 against the surface in every era', () => {
    for (const era of ['0', '1', '2', '3']) {
      const t = tokens(era);
      expect(ratio(t['color-border-strong']!, t['color-surface']!), `era ${era}`).toBeGreaterThanOrEqual(3);
    }
  });
});
