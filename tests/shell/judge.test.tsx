import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Desktop } from '../../src/shell/Desktop';
import { useDesktop } from '../../src/state/desktop';
import { startDesktopBridge } from '../../src/state/desktopBridge';
import { initFromUrl } from '../../src/state/url';
import { reset } from './helpers';

beforeEach(() => { vi.stubGlobal('requestAnimationFrame', () => 1); vi.stubGlobal('cancelAnimationFrame', () => {}); reset(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const dim = () => [...document.querySelectorAll('.dock__item[aria-disabled="true"]')].map((e) => (e as HTMLElement).dataset.dock);

describe('judge paths (docs/game-design.md section 13)', () => {
  it('no path: only Mail is open, Mail has a badge, the rest of the Dock is dimmed, the prelude clock shows', () => {
    const { container } = render(<Desktop />);
    expect(useDesktop.getState().open).toEqual(['mail']);
    expect(dim()).toEqual(['desk', 'chat', 'notes', 'files', 'trash']);
    expect(container.querySelector('[data-dock="mail"] .dock__badge')?.textContent).toBe('1');
    expect(container.querySelector('[data-testid="menu-clock"]')!.textContent).toBe('Thu 00:52');
  });

  it('?press=1: the Dock is fully lit and the clock follows the shift (windows come from the bridge)', () => {
    const stop = startDesktopBridge();
    initFromUrl('?press=1');
    const { container } = render(<Desktop />);
    expect(dim()).toEqual([]);
    expect(container.querySelector('[data-testid="menu-clock"]')!.textContent).toBe('Thu 01:00');
    act(() => { useDesktop.getState().openWindow('desk'); }); // the bridge opens these; the shell must allow it
    expect(useDesktop.getState().open).toContain('desk');
    stop();
  });

  it('?act=3&exposure=3: era 3, menu clock reads 04:45, Files and Trash still in the Dock', () => {
    initFromUrl('?act=3&exposure=3');
    const { container } = render(<Desktop />);
    expect(container.querySelector<HTMLElement>('[data-desktop]')!.dataset.era).toBe('3');
    expect(container.querySelector('[data-testid="menu-clock"]')!.textContent).toBe('Thu 04:45');
    expect(container.querySelector('[data-dock="files"]')).toBeTruthy();
    expect(container.querySelector('[data-dock="trash"]')).toBeTruthy();
  });
});
