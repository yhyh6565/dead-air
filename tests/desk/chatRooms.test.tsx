import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { Chat } from '../../src/desk/Chat';
import { Dock } from '../../src/shell/Dock';
import { BannerHost } from '../../src/shell/BannerHost';
import { LAYOUT } from '../../src/shell/layout';
import { CHAT } from '../../src/data/chat';
import { NOTES } from '../../src/data/notes';
import { roomOf } from '../../src/state/chatFeed';
import { ROOMS } from '../../src/state/desktopTypes';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';
import { reset } from '../shell/helpers';

const d = () => useDesktop.getState();
const pane = () => within(document.querySelector('.desk-pane') as HTMLElement);
const roomBtn = (n: RegExp) => screen.getByRole('button', { name: n });
const dockBadge = () => document.querySelector('[data-dock="chat"] .dock__badge')?.textContent ?? null;

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  window.matchMedia = (() => ({ matches: true, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  reset();
  useGame.getState().signIn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe('which line goes to which room', () => {
  it('maps the real script', () => {
    const room = (id: string) => roomOf(id);
    expect(room('C1-dana-hello')).toBe('night-desk');
    expect(room('C1-vic-hello')).toBe('night-desk');
    expect(room('C4-r')).toBe('night-desk');
    expect(room('C3-name')).toBe('Vic');
    expect(room('C1-r-file')).toBe('R');
    expect(room('C2-k-file')).toBe('K');
    expect(room('B-Dana-2')).toBe('Dana');
    expect(room('B-Theo-0')).toBe('Theo');
    expect(room('E-Theo-0')).toBe('night-desk');
  });

  it('room names and labels use no banned words and no exclamation marks', () => {
    render(<Chat />);
    const text = document.querySelector('.desk-chat')!.textContent!;
    expect(text).not.toMatch(/\b(player|level|game|retry|click|save|exposure|quota|segment|act)\b|!/i);
  });
});

describe('room list', () => {
  it('starts on # night-desk only, as buttons with aria-current on the open room', () => {
    render(<Chat />);
    const buttons = within(screen.getByRole('navigation', { name: 'Rooms' })).getAllByRole('button');
    expect(buttons).toHaveLength(1);
    expect(buttons[0]!.getAttribute('aria-current')).toBe('true');
    expect(buttons[0]!.getAttribute('tabindex')).not.toBe('-1'); // reachable with Tab
  });

  it('lists R. and K. when their files arrive, greyed, in the order # night-desk, R., K.', () => {
    render(<Chat />);
    act(() => { d().deliverNote('nd06', { silent: true }); d().deliverNote('nd05', { silent: true }); });
    const names = within(screen.getByRole('navigation', { name: 'Rooms' })).getAllByRole('button').map((b) => b.querySelector('.desk-room__name')!.textContent);
    expect(names).toEqual(['# night-desk', 'R. (deactivated)', 'K. (deactivated)']);
    expect(roomBtn(/^R\. \(deactivated\)/).getAttribute('data-off')).toBe('true');
    fireEvent.click(roomBtn(/^K\./));
    expect(pane().getByRole('button', { name: 'handoff-ND-05.txt' })).toBeTruthy();
    expect(pane().queryByRole('button', { name: 'handoff-notes.txt' })).toBeNull();
  });

  it('shows the Vic room with a badge when the name question arrives, and never switches rooms by itself', () => {
    render(<><Chat /><Dock /></>);
    act(() => useGame.setState({ clock: 149 }));
    expect(screen.queryByRole('button', { name: /^Vic/ })).toBeNull();
    act(() => useGame.setState({ clock: 150 }));
    const vic = roomBtn(/^Vic/);
    expect(vic.querySelector('.desk-room__badge')?.textContent).toContain('1');
    expect(roomBtn(/# night-desk/).getAttribute('aria-current')).toBe('true');
    expect(pane().queryByLabelText('Reply')).toBeNull();
    expect(dockBadge()).toBe('1');
    fireEvent.click(vic);
    expect(vic.getAttribute('aria-current')).toBe('true');
    expect(vic.querySelector('.desk-room__badge')).toBeNull();
    expect(dockBadge()).toBeNull();
    expect(pane().getByLabelText('Reply')).toBeTruthy();
  });

  it('answering the name question still goes through answerChat (exposure rule R6)', () => {
    const spy = vi.fn();
    useGame.setState({ answerChat: spy, clock: 150 });
    render(<Chat />);
    fireEvent.click(roomBtn(/^Vic/));
    fireEvent.change(pane().getByLabelText('Reply'), { target: { value: 'Jamie' } });
    fireEvent.click(pane().getByRole('button', { name: 'Send' }));
    expect(spy).toHaveBeenCalledWith('Jamie');
  });

  it('keeps focus on the room button when a line arrives', () => {
    render(<Chat />);
    const b = roomBtn(/# night-desk/);
    b.focus();
    act(() => useGame.setState({ clock: 20 }));
    expect(document.activeElement).toBe(b);
  });

  it('only the open room is a live region', () => {
    render(<Chat />);
    expect(document.querySelectorAll('[aria-live="polite"]').length).toBe(1);
    expect(document.querySelector('.desk-pane [aria-live="polite"]')).toBeTruthy();
  });
});

describe('messenger bubbles', () => {
  it('groups consecutive lines of one sender and puts a time in every bubble', () => {
    useGame.setState({ clock: 20 }); // Dana hello, notes (signin), Dana slot (3), Theo (8), Vic (16)
    render(<Chat />);
    const rows = [...document.querySelectorAll('.desk-pane li.desk-msg')];
    expect(rows.length).toBeGreaterThanOrEqual(5);
    const dana = rows.filter((r) => r.getAttribute('data-from') === 'Dana');
    expect(dana[0]!.className).toContain('desk-msg--first');
    expect(dana[1]!.className).toContain('desk-msg--cont');
    expect(dana[1]!.querySelector('.desk-chat__from')).toBeNull();
    expect(dana[0]!.querySelector('.desk-chat__from')!.textContent).toBe('Dana');
    for (const r of rows) expect(r.querySelector('time')!.textContent).toMatch(/^\d\d:\d\d$/);
  });

  it('shows the Tonight chip and a Read only bar where a reply is not possible', () => {
    render(<Chat />);
    expect(pane().getByText('Tonight')).toBeTruthy();
    expect(pane().getByText('Read only')).toBeTruthy();
  });
});

describe('banners and the Dock', () => {
  it('a Chat file banner opens Chat on that room', () => {
    render(<><Chat /><BannerHost /></>);
    act(() => { d().deliverNote('nd05'); });
    const banner = d().banners[0]!;
    expect(banner.room).toBe('K');
    act(() => { d().setChatRoom('night-desk'); });
    expect(roomBtn(/# night-desk/).getAttribute('aria-current')).toBe('true');
    fireEvent.click(document.querySelector('.banner')!);
    expect(roomBtn(/^K\./).getAttribute('aria-current')).toBe('true');
  });

  it('every Chat banner in the note data names a room', () => {
    for (const n of NOTES) if (n.banner?.app === 'Chat') expect(n.banner.room).toBeTruthy();
  });

  it('the Dock Chat badge is the total unread over all rooms', () => {
    render(<><Chat /><Dock /></>);
    act(() => { d().deliverNote('nd06', { silent: true }); d().deliverNote('nd05', { silent: true }); });
    expect(dockBadge()).toBe('2');
    fireEvent.click(roomBtn(/^R\./));
    expect(dockBadge()).toBe('1');
    fireEvent.click(roomBtn(/^K\./));
    expect(dockBadge()).toBeNull();
  });

  it('all room ids have a name and the chat script covers them', () => {
    expect(ROOMS).toHaveLength(6);
    expect(CHAT.some((l) => roomOf(l.id) === 'Vic')).toBe(true);
  });
});

describe('Chat window layout', () => {
  it.each(['pre', 'shift'] as const)('%s: Chat stays right of the Desk window and inside the stage', (set) => {
    const desk = LAYOUT[set].desk;
    const c = LAYOUT[set].chat;
    expect(c.x).toBeGreaterThanOrEqual(desk.x + desk.w);
    expect(c.x + c.w).toBeLessThanOrEqual(100);
    expect(c.y + c.h).toBeLessThanOrEqual(100);
    expect(c.w).toBeGreaterThanOrEqual(31);
  });
});
