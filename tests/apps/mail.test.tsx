import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { MailApp } from '../../src/apps/MailApp';
import { OFFER } from '../../src/data/offer';
import { NOTE_BY_ID } from '../../src/data/notes';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';

beforeEach(() => { useGame.getState().newShift(); useDesktop.getState().resetAll(); });
afterEach(cleanup);

describe('Mail', () => {
  it('before the shift "Open the staff portal" is a button', () => {
    render(<MailApp />);
    expect(screen.getByRole('button', { name: OFFER.openPortal })).toBeTruthy();
  });

  it('during the shift it is plain text', () => {
    useGame.getState().signIn();
    render(<MailApp />);
    expect(screen.queryByRole('button', { name: OFFER.openPortal })).toBeNull();
    expect(screen.getByText(OFFER.openPortal)).toBeTruthy();
  });

  it("shows M.'s mail only once nd01 exists, and marks it seen when read", () => {
    useGame.getState().signIn();
    render(<MailApp />);
    expect(screen.queryByText(NOTE_BY_ID.nd01.subject!)).toBeNull();
    act(() => useDesktop.getState().deliverNote('nd01', { silent: true }));
    const item = screen.getByRole('button', { name: new RegExp(NOTE_BY_ID.nd01.subject!) });
    expect(useDesktop.getState().notes.nd01?.seen).toBe(false);
    fireEvent.click(item);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(NOTE_BY_ID.nd01.subject);
    expect(useDesktop.getState().notes.nd01?.seen).toBe(true);
  });

  it('lists the offer as an unread row (bold) before the shift and reads it by default', () => {
    render(<MailApp />);
    const row = screen.getByRole('button', { name: new RegExp(OFFER.subject) }).closest('li')!;
    expect(row.getAttribute('data-unread')).toBe('true');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(OFFER.subject);
    expect(screen.getByText(OFFER.toMe)).toBeTruthy();
    expect(screen.getByRole('button', { name: OFFER.reply })).toBeTruthy();
  });

  it('has a search field, a disabled Compose and the five folders', () => {
    render(<MailApp />);
    expect(screen.getByRole('searchbox', { name: OFFER.search })).toBeTruthy();
    expect(screen.getByRole('button', { name: OFFER.compose }).getAttribute('aria-disabled')).toBe('true');
    for (const f of Object.values(OFFER.folders)) expect(screen.getByRole('button', { name: new RegExp(f) })).toBeTruthy();
  });

  it("M.'s row is unread until opened, then bold goes away; opening the offer again shows its actions", () => {
    useGame.getState().signIn();
    act(() => useDesktop.getState().deliverNote('nd01', { silent: true }));
    render(<MailApp />);
    const row = screen.getByRole('button', { name: new RegExp(NOTE_BY_ID.nd01.subject!) }).closest('li')!;
    expect(row.getAttribute('data-unread')).toBe('true');
    fireEvent.click(within(row as HTMLElement).getByRole('button', { name: new RegExp(NOTE_BY_ID.nd01.subject!) }));
    expect(row.getAttribute('data-unread')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(OFFER.subject) }));
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(OFFER.subject);
    expect(screen.getByText(OFFER.visitSite)).toBeTruthy();
  });

  it('starring a row shows it in Starred; Sent is empty', () => {
    render(<MailApp />);
    fireEvent.click(screen.getByRole('button', { name: OFFER.star }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^${OFFER.folders.starred}`) }));
    expect(screen.getByRole('button', { name: new RegExp(OFFER.subject) })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: new RegExp(OFFER.folders.sent) }));
    expect(screen.getByText(OFFER.empty)).toBeTruthy();
  });
});
