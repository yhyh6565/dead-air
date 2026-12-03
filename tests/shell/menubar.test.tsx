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
  it('before sign-in: the prelude clock and the speaker button only', () => {
    const { container } = render(<MenuBar />);
    expect(clock()).toBe('Thu 00:52');
    expect(container.querySelector('.menubar__onair, .desk-onair')).toBeNull();
    expect(screen.queryByTestId('vu')).toBeNull();
    expect(container.textContent).not.toMatch(/ND-0/);
    expect(screen.getByRole('button', { name: 'Sound off' })).toBeTruthy();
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

  it('holds no station state: no ON AIR, listeners, mic meter or desk code, on air or not', () => {
    useGame.getState().signIn();
    const { container } = render(<MenuBar />);
    const none = () => {
      expect(container.textContent).not.toMatch(/ON AIR|Listening|Desk mic|ND-0/);
      expect(screen.queryByTestId('listeners')).toBeNull();
      expect(screen.queryByTestId('vu')).toBeNull();
    };
    none();
    act(() => useGame.getState().jumpTo(2, 0));
    none();
    act(() => useGame.setState({ phase: 'ending', ending: 'deadair', clock: 211 }));
    none();
  });

  it('the speaker button is an icon with an accessible name and a tooltip', () => {
    const { container } = render(<MenuBar />);
    const b = screen.getByRole('button', { name: 'Sound off' });
    expect(b.textContent).toBe('');
    expect(b.getAttribute('title')).toBe('Sound off');
    expect(b.querySelector('svg')).not.toBeNull();
    expect(container.textContent).not.toMatch(/Sound/);
  });

  it('names the focused app', () => {
    useGame.getState().signIn();
    render(<MenuBar />);
    expect(screen.getByTestId('menu-app').textContent).toBe('Desktop');
    act(() => { useDesktop.getState().openWindow('desk'); useDesktop.getState().openWindow('chat'); });
    expect(screen.getByTestId('menu-app').textContent).toBe('Chat');
  });
});
