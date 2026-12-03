import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { BrowserApp } from '../../src/apps/BrowserApp';
import { DetailsPage } from '../../src/apps/DetailsPage';
import { TeamPage } from '../../src/apps/TeamPage';
import { audio, createEngine } from '../../src/audio/engine';
import { DEFAULT_PERSONA } from '../../src/data/persona';
import { SITE, studioLine } from '../../src/data/site';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';

beforeEach(() => { useGame.getState().newShift(); useDesktop.getState().resetAll(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

const listen = () => screen.getByRole('button', { name: new RegExp(`${SITE.onAir.listen}|${SITE.onAir.stop}`) }) as HTMLButtonElement;

describe('station identity', () => {
  it('shows the wordmark, the frequency and the dial', () => {
    render(<BrowserApp />);
    expect(screen.getByText(SITE.frequency)).toBeTruthy();
    expect(screen.getByRole('img', { name: SITE.dialLabel })).toBeTruthy();
  });
});

describe('On air now', () => {
  it('before sign-in: starts at 01:00, nothing plays', () => {
    const spy = vi.spyOn(audio, 'listenLive');
    render(<BrowserApp />);
    expect(screen.getByRole('region', { name: SITE.onAir.offLabel }).textContent).toContain(SITE.onAir.host);
    expect(screen.getByText(SITE.onAir.before)).toBeTruthy();
    expect(listen().disabled).toBe(true);
    fireEvent.click(listen());
    expect(spy).not.toHaveBeenCalled();
  });

  it('on shift with sound off: muted, nothing plays', () => {
    useGame.getState().signIn();
    vi.spyOn(audio, 'isEnabled').mockReturnValue(false);
    const spy = vi.spyOn(audio, 'listenLive');
    render(<BrowserApp />);
    expect(screen.getByText(SITE.onAir.muted)).toBeTruthy();
    expect(listen().disabled).toBe(true);
    expect(spy).not.toHaveBeenCalled();
  });

  it('on shift with sound on: plays only when pressed, replays the desk noise count, stops', () => {
    useGame.getState().signIn();
    useGame.setState({ log: { ...useGame.getState().log, noiseEvents: 2 } });
    vi.spyOn(audio, 'isEnabled').mockReturnValue(true);
    const play = vi.spyOn(audio, 'listenLive').mockReturnValue(true);
    const stop = vi.spyOn(audio, 'stopLive').mockImplementation(() => {});
    render(<BrowserApp />);
    expect(play).not.toHaveBeenCalled(); // never autoplays
    act(() => { fireEvent.click(listen()); });
    expect(play).toHaveBeenCalledWith(2);
    stop.mockClear();
    cleanup();
    expect(stop).toHaveBeenCalled(); // leaving the page stops it
  });

  it('the engine refuses to start while sound is off', () => {
    expect(createEngine().listenLive(3)).toBe(false);
  });
});

describe('schedule and presenters', () => {
  it('draws Mon to Sun columns and a row per daypart', () => {
    render(<BrowserApp />);
    for (const d of SITE.days) expect(screen.getByRole('columnheader', { name: d })).toBeTruthy();
    expect(screen.getAllByRole('row').length).toBeGreaterThanOrEqual(SITE.schedule.length + 1);
  });

  it("Vic's photo frame is empty; the others hold initials", () => {
    render(<BrowserApp />);
    const vic = screen.getByRole('img', { name: 'Photo of Vic' });
    expect(vic.childNodes.length).toBe(0);
    expect(vic.textContent).toBe('');
    expect(screen.getByRole('img', { name: 'Photo of Marta Ilves' }).textContent).toBe('MI');
  });
});

describe('studio line', () => {
  it('is digits only and echoes the flat on file (4B, 212 -> 0412)', () => {
    const n = studioLine(DEFAULT_PERSONA.address);
    expect(n).toMatch(/^555-\d{4}$/);
    expect(n.slice(-4)).toBe('0412');
    render(<BrowserApp />);
    expect(screen.getByText(n)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: SITE.studioWriteButton }));
    expect(useDesktop.getState().page).toBe('send');
  });
});

describe('staff header', () => {
  const header = /Night Signal FM\s*·\s*Staff Services\s*·\s*Studio B/;
  it('is on HR, Team and the details window, and not on the home page', () => {
    const { container, unmount } = render(<BrowserApp />);
    expect(container.querySelector('.staffbar')).toBeNull();
    act(() => useDesktop.getState().setPage('hr'));
    expect(container.querySelector('.staffbar')?.textContent).toMatch(header);
    act(() => useDesktop.getState().setPage('team'));
    expect(container.querySelector('.staffbar')?.textContent).toMatch(header);
    unmount();
    const d = render(<DetailsPage />);
    expect(d.container.querySelector('.staffbar')?.textContent).toMatch(header);
    d.unmount();
    const t = render(<TeamPage ending />);
    expect(t.container.querySelector('.staffbar')).toBeTruthy();
  });
});
