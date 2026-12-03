import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, within, fireEvent, render, screen } from '@testing-library/react';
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

const pane = () => within(document.querySelector('.desk-pane') as HTMLElement);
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
  beforeEach(() => { d().setChatRoom('R'); });

  it('shows only once the note is delivered, labelled with its time', () => {
    render(<Chat />);
    expect(screen.queryByRole('button', { name: FILE })).toBeNull();
    expect(screen.queryByRole('button', { name: /R\. \(deactivated\)/ })).toBeNull(); // no room before the file
    act(() => d().deliverNote('nd06', { silent: true }));
    expect(screen.getByRole('button', { name: FILE })).toBeTruthy();
    expect(pane().getByText('04:44')).toBeTruthy();
  });

  it('downloads for 0.9 s on the first press, then opens the note once', () => {
    vi.useFakeTimers();
    try {
      act(() => d().deliverNote('nd06', { silent: true }));
      render(<Chat />);
      fireEvent.click(screen.getByRole('button', { name: FILE }));
      expect(pane().getByText('Downloading...')).toBeTruthy();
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
    expect(pane().getByText('This message was deleted.')).toBeTruthy();
  });
});

const room = (name: RegExp | string) => screen.getByRole('button', { name });

describe('chat', () => {
  it('shows a time line only after its clock, with its shift time in the bubble', () => {
    render(<Chat />);
    expect(pane().queryByText(/Time line/)).toBeNull();
    act(() => useGame.setState({ clock: 10 }));
    expect(pane().getByText(/Time line for ND-0\d/)).toBeTruthy();
    expect(pane().getByText('01:10')).toBeTruthy();
  });

  it('puts the channel line in # night-desk and the R. direct line in Vic, greyed', () => {
    render(<Chat />);
    act(() => useGame.setState({ log: { ...useGame.getState().log, deadAirCount: 1 } }));
    expect(pane().getByText(/Dead air, /)).toBeTruthy();
    expect(pane().queryByText('Direct note.')).toBeNull();
    fireEvent.click(room(/^Vic/));
    expect(pane().getByText('Direct note.')).toBeTruthy();
    expect(pane().queryByText(/Dead air, /)).toBeNull();
    expect(document.querySelector('li[data-deactivated="true"]')).toBeTruthy();
  });

  it('asksName reply lives in the Vic room, calls answerChat and shows as You on the right', () => {
    const spy = vi.fn();
    useGame.setState({ answerChat: spy });
    render(<Chat />);
    act(() => useGame.setState({ clock: 20 }));
    expect(screen.queryByLabelText('Reply')).toBeNull(); // not in the channel
    fireEvent.click(room(/^Vic/));
    fireEvent.change(screen.getByLabelText('Reply'), { target: { value: 'Jamie' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(spy).toHaveBeenCalledWith('Jamie');
    const you = pane().getByText('Jamie').closest('li')!;
    expect(you.className).toContain('desk-msg--you');
    expect(you.querySelector('time')!.textContent).toMatch(/^\d\d:\d\d$/);
    expect(screen.queryByLabelText('Reply')).toBeNull();
  });
});
