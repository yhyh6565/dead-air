import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MailApp } from '../../src/apps/MailApp';
import { OFFER } from '../../src/data/offer';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';

const BANNED = /\b(player|level|game|retry|click|save|exposure|quota|segment|act)\b/i;

beforeEach(() => { useGame.getState().newShift(); useDesktop.getState().resetAll(); });
afterEach(cleanup);

describe('offer email (first screen)', () => {
  it('says what tonight is and opens the staff portal in the Browser', () => {
    render(<MailApp />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(OFFER.subject);
    expect(screen.getByText(/Your desk code is ND-07\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: OFFER.openPortal }));
    expect(useGame.getState().phase).toBe('hr');
    expect(useDesktop.getState().page).toBe('hr');
    expect(useDesktop.getState().open).toContain('browser');
  });

  it('can visit the station site first', () => {
    render(<MailApp />);
    fireEvent.click(screen.getByRole('button', { name: OFFER.visitSite }));
    expect(useDesktop.getState().page).toBe('home');
    expect(useDesktop.getState().open).toContain('browser');
  });

  it('keeps the fourth wall and has no exclamation marks', () => {
    const all = [OFFER.subject, OFFER.preview, OFFER.compose, OFFER.search, OFFER.empty, OFFER.toMe, OFFER.reply, OFFER.forward, ...Object.values(OFFER.folders), OFFER.openPortal, OFFER.visitSite, ...OFFER.body, ...OFFER.signature];
    for (const s of all) {
      expect(s, s).not.toMatch(BANNED);
      expect(s, s).not.toContain('!');
    }
  });
});
