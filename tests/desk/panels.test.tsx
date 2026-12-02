import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Chat } from '../../src/desk/Chat';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';

vi.mock('../../src/data/chat', () => ({
  CHAT: [
    { id: 't1', from: 'Dana', text: 'Time line for {desk}.', at: 10 },
    { id: 'e1', from: 'Theo', text: 'Dead air, {name}.', on: 'firstDeadAir' },
    { id: 'q1', from: 'Vic', text: 'What is your name?', at: 20, asksName: true },
    { id: 'd1', from: 'R.', text: 'Direct note.', at: 0, dm: true, deactivated: true },
    { id: 'f6', from: 'R.', text: '', on: 'signin', deactivated: true, file: 'nd06', time: '04:44' },
  ],
}));

const d = () => useDesktop.getState();

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  useGame.getState().newShift();
  useGame.getState().signIn();
  d().resetAll();
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const FILE = 'handoff-notes.txt';

describe("R.'s file card in chat", () => {
  it('shows only once the note is delivered, labelled with its time', () => {
    render(<Chat />);
    expect(screen.queryByRole('button', { name: FILE })).toBeNull();
    act(() => d().deliverNote('nd06', { silent: true }));
    expect(screen.getByRole('button', { name: FILE })).toBeTruthy();
    expect(screen.getByText('04:44')).toBeTruthy();
  });

  it('downloads for 0.9 s on the first press, then opens the note once', () => {
    vi.useFakeTimers();
    try {
      act(() => d().deliverNote('nd06', { silent: true }));
      render(<Chat />);
      fireEvent.click(screen.getByRole('button', { name: FILE }));
      expect(screen.getByText('Downloading...')).toBeTruthy();
      expect(d().noteOpen).toBeNull();
      fireEvent.click(screen.getByRole('button', { name: FILE })); // a second press while loading does nothing
      act(() => { vi.advanceTimersByTime(900); });
      expect(d().noteOpen).toBe('nd06');
      expect(d().handoff.opens).toBe(1);
      expect(d().open).toContain('notes');
    } finally {
      vi.useRealTimers();
    }
  });

  it('opens at once under reduced motion', () => {
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    act(() => d().deliverNote('nd06', { silent: true }));
    render(<Chat />);
    fireEvent.click(screen.getByRole('button', { name: FILE }));
    expect(d().noteOpen).toBe('nd06');
  });

  it('is replaced by "This message was deleted." after the third close', () => {
    window.matchMedia = ((q: string) => ({ matches: true, media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    act(() => d().deliverNote('nd06', { silent: true }));
    render(<Chat />);
    for (let i = 1; i <= 3; i++) {
      act(() => { d().openNote('nd06', i * 1000); });
      act(() => { d().closeWindow('notes', 0); });
    }
    expect(screen.queryByRole('button', { name: FILE })).toBeNull();
    expect(screen.getByText('This message was deleted.')).toBeTruthy();
  });
});

describe('chat', () => {
  it('shows a time line only after its clock', () => {
    render(<Chat />);
    expect(screen.queryByText(/Time line/)).toBeNull();
    act(() => useGame.setState({ clock: 10 }));
    expect(screen.getByText(/Time line for ND-0\d/)).toBeTruthy();
  });

  it('shows an event line after its event, and DMs greyed in Direct', () => {
    render(<Chat />);
    expect(screen.queryByText(/Dead air,/)).toBeNull();
    act(() => useGame.setState({ log: { ...useGame.getState().log, deadAirCount: 1 } }));
    expect(screen.getByText(/Dead air, /)).toBeTruthy();
    expect(screen.getByText('Direct note.')).toBeTruthy();
    expect(screen.getAllByText('(deactivated)').length).toBe(1); // the DM
  });

  it('asksName reply calls answerChat and shows as You', () => {
    const spy = vi.fn();
    useGame.setState({ answerChat: spy });
    render(<Chat />);
    expect(screen.queryByLabelText('Reply')).toBeNull();
    act(() => useGame.setState({ clock: 20 }));
    fireEvent.change(screen.getByLabelText('Reply'), { target: { value: 'Jamie' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(spy).toHaveBeenCalledWith('Jamie');
    expect(screen.getByText('You')).toBeTruthy();
    expect(screen.queryByLabelText('Reply')).toBeNull();
  });
});
