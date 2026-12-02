import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BrowserApp } from '../../src/apps/BrowserApp';
import { PERSONA_FIELDS } from '../../src/data/persona';
import { SITE } from '../../src/data/site';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';

beforeEach(() => { useGame.getState().newShift(); useDesktop.getState().resetAll(); });
afterEach(cleanup);

const address = () => (screen.getByLabelText(SITE.addressLabel) as HTMLInputElement).value;
const confirmAll = () => PERSONA_FIELDS.forEach((f) => fireEvent.click(screen.getByRole('button', { name: new RegExp(`${SITE.hrConfirmLabel}.*${f.label}`) })));

describe('Browser', () => {
  it('has a read-only address per page', () => {
    render(<BrowserApp />);
    expect((screen.getByLabelText(SITE.addressLabel) as HTMLInputElement).readOnly).toBe(true);
    expect(address()).toBe('nightsignal.fm');
    for (const [page, addr] of [['hr', 'staff.nightsignal.fm'], ['signin', 'desk.nightsignal.fm/sign-in'], ['archive', 'nightsignal.fm/archive']] as const) {
      act(() => useDesktop.getState().setPage(page));
      expect(address()).toBe(addr);
    }
  });

  it('opens on the home page during the shift and reaches the HR portal from the site', () => {
    useGame.getState().signIn();
    render(<BrowserApp />);
    expect(screen.getByRole('heading', { name: SITE.scheduleTitle })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: SITE.staffLinkLabel }));
    expect(useGame.getState().phase).toBe('desk'); // the phase does not move
    expect(useDesktop.getState().page).toBe('hr');
    expect(screen.queryByRole('button', { name: SITE.hrContinueLabel })).toBeNull();
  });

  it('shows the Team link only after the details are confirmed, then the roster', () => {
    useGame.getState().goTo('hr');
    useDesktop.getState().setPage('hr');
    render(<BrowserApp />);
    expect(screen.queryByRole('button', { name: SITE.teamLinkLabel })).toBeNull();
    confirmAll();
    fireEvent.click(screen.getByRole('button', { name: SITE.teamLinkLabel }));
    expect(address()).toBe('staff.nightsignal.fm/team');
    expect(screen.getAllByText('Missing')).toHaveLength(6);
    expect(screen.getByText('On shift')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show log ND-01' }));
    expect(screen.getByText('Queue cleared.')).toBeTruthy();
  });

  it('puts the page at the top of the scroll container, not the window', () => {
    const scrollTo = vi.fn();
    window.HTMLElement.prototype.scrollTo = scrollTo as never;
    render(<BrowserApp />);
    act(() => useDesktop.getState().setPage('send'));
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });
});
