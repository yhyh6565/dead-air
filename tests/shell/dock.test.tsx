import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Dock, DOCK_ORDER } from '../../src/shell/Dock';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { reset } from './helpers';

beforeEach(() => { vi.stubGlobal('requestAnimationFrame', () => 1); vi.stubGlobal('cancelAnimationFrame', () => {}); reset(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const items = () => [...document.querySelectorAll<HTMLElement>('.dock__item')];
const order = () => items().map((el) => el.dataset.dock);

describe('Dock', () => {
  it('is a toolbar with seven items in a fixed order and one tab stop', () => {
    render(<Dock />);
    expect(screen.getByRole('toolbar')).toBeTruthy();
    expect(order()).toEqual(['mail', 'browser', 'desk', 'chat', 'notes', 'files', 'trash']);
    expect(order()).toEqual([...DOCK_ORDER]);
    expect(items().filter((el) => el.tabIndex === 0)).toHaveLength(1);
  });

  it('arrow keys move focus and wrap; Home and End jump', () => {
    render(<Dock />);
    items()[0]!.focus();
    fireEvent.keyDown(items()[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(items()[1]);
    fireEvent.keyDown(items()[1]!, { key: 'ArrowLeft' });
    fireEvent.keyDown(items()[0]!, { key: 'ArrowLeft' });
    expect(document.activeElement).toBe(items()[6]);
    fireEvent.keyDown(items()[6]!, { key: 'Home' });
    expect(document.activeElement).toBe(items()[0]);
    expect(items()[0]!.tabIndex).toBe(0);
  });

  it('before sign-in only Mail and Browser open; the rest are dimmed and aria-disabled', () => {
    render(<Dock />);
    const dim = items().filter((el) => el.getAttribute('aria-disabled') === 'true').map((el) => el.dataset.dock);
    expect(dim).toEqual(['desk', 'chat', 'notes', 'files', 'trash']);
    fireEvent.click(items()[2]!);
    expect(useDesktop.getState().open).toEqual([]);
    fireEvent.click(items()[0]!);
    expect(useDesktop.getState().open).toEqual(['mail']);
    expect(items()[0]!.dataset.running).toBe('true');
  });

  it('after sign-in everything opens; Enter on Trash shows the Trash folder', () => {
    useGame.getState().signIn();
    render(<Dock />);
    expect(items().some((el) => el.getAttribute('aria-disabled') === 'true')).toBe(false);
    fireEvent.click(items()[6]!);
    expect(useDesktop.getState().open).toEqual(['files']);
    expect(useDesktop.getState().folder).toBe('trash');
    expect(items()[6]!.dataset.running).toBe('true');
    expect(items()[5]!.dataset.running).toBeUndefined();
  });

  it('badges: Mail 1 before sign-in, Files for unseen downloads, Trash full', () => {
    const { rerender } = render(<Dock />);
    expect(items()[0]!.querySelector('.dock__badge')?.textContent).toBe('1');
    useGame.getState().signIn();
    act(() => { useDesktop.getState().deliverNote('nd02', { silent: true }); useDesktop.getState().deliverNote('nd04', { silent: true }); });
    rerender(<Dock />);
    expect(items()[0]!.querySelector('.dock__badge')).toBeNull();
    expect(items()[5]!.querySelector('.dock__badge')?.textContent).toBe('1');
    expect(items()[6]!.dataset.full).toBe('true');
  });
});
