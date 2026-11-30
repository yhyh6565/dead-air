import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Desk } from '../../src/desk/Desk';
import { useGame } from '../../src/state/store';

vi.mock('../../src/data/chat', () => ({
  CHAT: [
    { id: 't1', from: 'Dana', text: 'Time line for {desk}.', at: 10 },
    { id: 'e1', from: 'Theo', text: 'Dead air, {name}.', on: 'firstDeadAir' },
    { id: 'q1', from: 'Vic', text: 'What is your name?', at: 20, asksName: true },
    { id: 'd1', from: 'R.', text: 'Direct note.', at: 0, dm: true, deactivated: true },
  ],
}));

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  useGame.getState().newShift();
  useGame.getState().signIn();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('handoff', () => {
  it('opens and closes with the button and Escape, moving focus', () => {
    render(<Desk />);
    const tab = screen.getByRole('button', { name: 'Handoff' });
    fireEvent.click(tab);
    const panel = screen.getByRole('region', { name: 'Handoff' });
    expect(document.activeElement).toBe(panel);
    fireEvent.click(tab);
    expect(screen.queryByRole('region', { name: 'Handoff' })).toBeNull();
    expect(document.activeElement).toBe(tab);
    fireEvent.click(tab);
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(screen.queryByRole('region', { name: 'Handoff' })).toBeNull();
  });

  it('strikes R7 and shows a comment only on focus', () => {
    const { container } = render(<Desk />);
    fireEvent.click(screen.getByRole('button', { name: 'Handoff' }));
    expect(container.querySelector('[data-rule="R7"] s')).toBeTruthy();
    expect(screen.queryByText(/Slow hands/)).toBeNull();
    fireEvent.focus(container.querySelector('[data-rule="R5"]')!);
    expect(screen.getByText(/Slow hands/)).toBeTruthy();
    fireEvent.blur(container.querySelector('[data-rule="R5"]')!);
    expect(screen.queryByText(/Slow hands/)).toBeNull();
    expect(screen.getByText("You're doing fine.")).toBeTruthy();
  });
});

describe('staff', () => {
  it('lists six Missing and the current desk On shift', () => {
    render(<Desk />);
    fireEvent.click(screen.getByRole('button', { name: 'Staff' }));
    expect(screen.getAllByText('Missing')).toHaveLength(6);
    expect(screen.getByText('On shift')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show log ND-01' }));
    expect(screen.getByText('Queue cleared.')).toBeTruthy();
  });
});

describe('chat', () => {
  it('shows a time line only after its clock', () => {
    render(<Desk />);
    expect(screen.queryByText(/Time line/)).toBeNull();
    act(() => useGame.setState({ clock: 10 }));
    expect(screen.getByText(/Time line for ND-0\d/)).toBeTruthy();
  });

  it('shows an event line after its event, and DMs greyed in Direct', () => {
    render(<Desk />);
    expect(screen.queryByText(/Dead air,/)).toBeNull();
    act(() => useGame.setState({ log: { ...useGame.getState().log, deadAirCount: 1 } }));
    expect(screen.getByText(/Dead air, /)).toBeTruthy();
    expect(screen.getByText('Direct note.')).toBeTruthy();
    expect(screen.getByText('(deactivated)')).toBeTruthy();
  });

  it('asksName reply calls answerChat and shows as You', () => {
    const spy = vi.fn();
    useGame.setState({ answerChat: spy });
    render(<Desk />);
    expect(screen.queryByLabelText('Reply')).toBeNull();
    act(() => useGame.setState({ clock: 20 }));
    fireEvent.change(screen.getByLabelText('Reply'), { target: { value: 'Jamie' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(spy).toHaveBeenCalledWith('Jamie');
    expect(screen.getByText('You')).toBeTruthy();
    expect(screen.queryByLabelText('Reply')).toBeNull();
  });
});
