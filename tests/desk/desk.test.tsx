import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Desk } from '../../src/desk/Desk';
import { useGame } from '../../src/state/store';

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

describe('desk', () => {
  it('has a shift clock in its header and no top bar, panels or tabs', () => {
    const { container } = render(<Desk />);
    expect(screen.getByTestId('shift-clock').textContent).toMatch(/^Shift \d\d:\d\d$/);
    expect(container.querySelector('.desk-top, .desk-tabs, .desk-panel')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Staff' })).toBeNull();
    expect(screen.getByTestId('vu')).toBeTruthy(); // the mic meter lives in the Desk header, not the menu bar
  });

  it('shows a letter when its row is selected', () => {
    render(<Desk />);
    expect(screen.getByText('Select a letter from the inbox.')).toBeTruthy();
    const first = useGame.getState().inbox[0]!; // Act 1 shows newest on top, so the store's first row is last
    fireEvent.click(screen.getAllByRole('button', { name: /^\d\d:\d\d/ }).at(-1)!);
    expect(useGame.getState().selected).toBe(first);
    expect(screen.getByRole('button', { name: 'Approve' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Reject' })).toBeTruthy();
  });

  it('renders a hidden line with RevealLine', () => {
    useGame.getState().select('A1-harmonica');
    const { container } = render(<Desk />);
    expect(container.querySelector('[data-effect-id="A1-harmonica-4"]')).toBeTruthy();
  });

  it('greys the slot in Act 1 with no bar', () => {
    const { container } = render(<Desk />);
    expect(container.querySelector('.desk-slot')?.getAttribute('data-greyed')).toBe('true');
    expect(container.querySelector('.desk-slot__bar')).toBeNull();
  });

  it('refused Approve with a full slot sets refusedAt', () => {
    // Acts 2-3 letter data is not written yet, so set the state directly.
    useGame.getState().jumpTo(2, 0);
    const [a, b] = ['A1-harmonica', 'A1-record'];
    useGame.setState({ inbox: [a, b], slot: a });
    const before = useGame.getState().refusedAt;
    useGame.getState().select(b);
    const { container } = render(<Desk />);
    fireEvent.click(screen.getByRole('button', { name: 'Approve' }));
    expect(useGame.getState().refusedAt).toBeGreaterThan(before);
    expect(container.querySelector('.desk-slot')?.getAttribute('data-shake')).not.toBeNull();
  });

  it('Act 4 shows Reject and Approve, then only Sign out after Reject', () => {
    useGame.getState().jumpTo(4, 0);
    render(<Desk />);
    expect(screen.getByRole('button', { name: 'Reject' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Approve' })).toBeTruthy();
    expect(screen.queryByText('Inbox')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Reject' }));
    expect(screen.queryByRole('button', { name: 'Approve' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeTruthy();
  });
});
