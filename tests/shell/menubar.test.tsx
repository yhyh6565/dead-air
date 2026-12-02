import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { MenuBar } from '../../src/shell/MenuBar';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { reset } from './helpers';

beforeEach(() => { vi.stubGlobal('requestAnimationFrame', () => 1); vi.stubGlobal('cancelAnimationFrame', () => {}); reset(); });
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const clock = () => screen.getByTestId('menu-clock').textContent;

describe('MenuBar', () => {
  it('before sign-in: the prelude clock, no mic, no ON AIR, no desk code', () => {
    const { container } = render(<MenuBar />);
    expect(clock()).toBe('Thu 00:52');
    expect(container.querySelector('.menubar__onair')).toBeNull();
    expect(screen.queryByTestId('vu')).toBeNull();
    expect(container.textContent).not.toMatch(/ND-0/);
    expect(screen.getByRole('button', { name: /Sound/ })).toBeTruthy();
  });

  it('on the desk: the menu clock follows the shift, runs ahead at exposure 2, stops at 04:45 from exposure 3', () => {
    useGame.getState().signIn();
    render(<MenuBar />);
    expect(clock()).toBe('Thu 01:00');
    act(() => useGame.setState({ clock: 60, exposure: 1 }));
    expect(clock()).toBe('Thu 02:00');
    act(() => useGame.setState({ exposure: 2 }));
    expect(clock()).toBe('Thu 02:07');
    act(() => useGame.setState({ exposure: 3, clock: 61 }));
    expect(clock()).toBe('Thu 04:45');
  });

  it('ON AIR is off before 02:00 and lit in Act 2; listeners appear from Act 2', () => {
    useGame.getState().signIn();
    const { container } = render(<MenuBar />);
    expect(container.querySelector('.menubar__onair')!.textContent).toMatch(/ON AIR: off/);
    expect(screen.queryByTestId('listeners')).toBeNull();
    act(() => useGame.getState().jumpTo(2, 0));
    expect(container.querySelector('.menubar__onair')!.getAttribute('data-lit')).toBe('true');
    expect(screen.getByTestId('listeners')).toBeTruthy();
  });

  it('names the focused app', () => {
    useGame.getState().signIn();
    render(<MenuBar />);
    expect(screen.getByTestId('menu-app').textContent).toBe('Desktop');
    act(() => { useDesktop.getState().openWindow('desk'); useDesktop.getState().openWindow('chat'); });
    expect(screen.getByTestId('menu-app').textContent).toBe('Chat');
  });
});
