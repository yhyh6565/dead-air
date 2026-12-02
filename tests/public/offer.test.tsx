import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { PublicSite } from '../../src/public/PublicSite';
import { OFFER } from '../../src/data/offer';
import { SITE } from '../../src/data/site';
import { useGame } from '../../src/state/store';

const BANNED = /\b(player|level|game|retry|click|save|exposure|quota|segment|act)\b/i;

beforeEach(() => useGame.getState().newShift());
afterEach(cleanup);

describe('offer email (first screen)', () => {
  it('says what tonight is and opens the staff portal', () => {
    render(<PublicSite offer />);
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(OFFER.subject);
    expect(screen.getByText(/Your desk code is ND-07\./)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: OFFER.openPortal }));
    expect(useGame.getState().phase).toBe('hr');
  });

  it('can visit the station site first, which still links to the portal', () => {
    render(<PublicSite offer />);
    fireEvent.click(screen.getByRole('button', { name: OFFER.visitSite }));
    expect(screen.getByRole('button', { name: SITE.staffLinkLabel })).toBeTruthy();
  });

  it('keeps the fourth wall and has no exclamation marks', () => {
    const all = [OFFER.subject, OFFER.preview, OFFER.openPortal, OFFER.visitSite, ...OFFER.body, ...OFFER.signature];
    for (const s of all) {
      expect(s, s).not.toMatch(BANNED);
      expect(s, s).not.toContain('!');
    }
  });
});
