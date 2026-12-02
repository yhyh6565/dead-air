import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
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
});
