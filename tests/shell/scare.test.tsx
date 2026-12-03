import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { Desktop } from '../../src/shell/Desktop';
import { Wallpaper } from '../../src/shell/Wallpaper';
import { MailApp } from '../../src/apps/MailApp';
import { HrPage } from '../../src/public/pages';
import { OFFER, OFFER_RETURN } from '../../src/data/offer';
import { AWAY_MIN_MS, DARK_4B_MS, ERA_CUT_MS, TITLE_AWAY, TITLE_BASE } from '../../src/data/timings';
import { ERA_GLITCH_MS } from '../../src/state/era';
import { initPersist, LAST_SHIFT_KEY, readLastShift } from '../../src/state/persist';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { reset } from './helpers';

const reduced = (on: boolean) => {
  window.matchMedia = ((q: string) => ({ matches: on && q.includes('reduce'), addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
};
const setHidden = (hidden: boolean) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => hidden });
  document.dispatchEvent(new Event('visibilitychange'));
};

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => {});
  reduced(false);
  localStorage.clear();
  document.title = TITLE_BASE;
  reset();
});
afterEach(() => { cleanup(); setHidden(false); vi.useRealTimers(); vi.unstubAllGlobals(); });

describe('the tab', () => {
  it('during the shift a hidden tab is retitled and the title returns with the tab', () => {
    useGame.getState().signIn();
    render(<Desktop />);
    setHidden(true);
    expect(document.title).toBe(TITLE_AWAY);
    setHidden(false);
    expect(document.title).toBe(TITLE_BASE);
  });

  it('before the shift a hidden tab keeps its title and nothing is announced', () => {
    render(<Desktop />);
    setHidden(true);
    expect(document.title).toBe(TITLE_BASE);
    act(() => { vi.advanceTimersByTime(AWAY_MIN_MS + 5_000); });
    setHidden(false);
    expect(useDesktop.getState().banners).toEqual([]);
  });

  it('after 20 s or more hidden one banner notes the absence, with the time', () => {
    useGame.getState().signIn();
    render(<Desktop />);
    setHidden(true);
    act(() => { vi.advanceTimersByTime(41_000); });
    setHidden(false);
    const [b] = useDesktop.getState().banners;
    expect(useDesktop.getState().banners.length).toBe(1);
    expect(b!.text).toBe('Desk idle 00:41. Nobody signed out.');
    expect(b!.from).toBe('ND-06 (deactivated)');
  });

  it('under 20 s hidden is not noted, and the banner never changes the game', () => {
    useGame.getState().signIn();
    render(<Desktop />);
    setHidden(true);
    act(() => { vi.advanceTimersByTime(AWAY_MIN_MS - 1_000); });
    setHidden(false);
    expect(useDesktop.getState().banners).toEqual([]);
    const before = JSON.stringify([useGame.getState().exposure, useGame.getState().act, useGame.getState().phase]);
    setHidden(true);
    act(() => { vi.advanceTimersByTime(60_000); });
    setHidden(false);
    expect(JSON.stringify([useGame.getState().exposure, useGame.getState().act, useGame.getState().phase])).toBe(before);
  });
});

describe('the return visit', () => {
  const endWith = (ending: 'missing' | 'home' | 'deadair') => {
    const stop = initPersist(localStorage, '');
    act(() => useGame.setState({ phase: 'ending', ending }));
    stop();
  };

  it('a first visit reads the offer as written', () => {
    render(<MailApp />);
    expect(screen.getAllByText(OFFER.subject).length).toBeGreaterThan(0);
    expect(screen.queryByText(OFFER_RETURN.subject)).toBeNull();
    expect(readLastShift(localStorage, '')).toBeNull();
  });

  it('an ending is remembered with its desk code, and the next offer is the follow-up', () => {
    endWith('missing');
    expect(JSON.parse(localStorage.getItem(LAST_SHIFT_KEY)!)).toEqual({ ending: 'missing', desk: 'ND-07' });
    reset();
    render(<MailApp />);
    expect(screen.getAllByText(OFFER_RETURN.subject).length).toBeGreaterThan(0);
    expect(screen.queryByText(OFFER.subject)).toBeNull();
    expect(screen.getByText(OFFER_RETURN.last.missing)).toBeTruthy();
    expect(screen.getAllByText(OFFER_RETURN.time).length).toBeGreaterThan(0);
  });

  it('each ending has its own line', () => {
    for (const e of ['home', 'deadair'] as const) {
      localStorage.setItem(LAST_SHIFT_KEY, JSON.stringify({ ending: e, desk: 'ND-07' }));
      render(<MailApp />);
      expect(screen.getByText(OFFER_RETURN.last[e])).toBeTruthy();
      cleanup();
    }
  });

  it('?press=1 and bad values give the clean offer; ?forget=1 clears the record', () => {
    localStorage.setItem(LAST_SHIFT_KEY, JSON.stringify({ ending: 'home', desk: 'ND-07' }));
    expect(readLastShift(localStorage, '?press=1')).toBeNull();
    localStorage.setItem(LAST_SHIFT_KEY, '{"ending":"x","desk":1}');
    expect(readLastShift(localStorage, '')).toBeNull();
    localStorage.setItem(LAST_SHIFT_KEY, JSON.stringify({ ending: 'home', desk: 'ND-07' }));
    initPersist(localStorage, '?forget=1')();
    expect(localStorage.getItem(LAST_SHIFT_KEY)).toBeNull();
  });

  it('newShift leaves the record alone', () => {
    endWith('home');
    useGame.getState().newShift();
    expect(readLastShift(localStorage, '')).not.toBeNull();
  });

  it('no in-world line breaks the copy rules', () => {
    const text = [OFFER_RETURN.subject, OFFER_RETURN.preview, ...OFFER_RETURN.body, ...Object.values(OFFER_RETURN.last), TITLE_AWAY].join(' ');
    expect(text).not.toMatch(/!|\b(player|level|game|retry|click|save|exposure|quota|segment|act)\b/i);
  });
});

describe('4B goes dark when the Address row is confirmed', () => {
  const dark = (c: HTMLElement) => c.querySelector('.wallpaper')!.getAttribute('data-dark4b') === 'true';

  it('goes dark for 1.5 s once, and a second confirm does nothing', () => {
    const { container } = render(<Wallpaper />);
    const hr = render(<HrPage values={{}} setValues={(v) => v as never} />);
    expect(dark(container)).toBe(false);
    act(() => useDesktop.getState().darken4B());
    expect(dark(container)).toBe(true);
    act(() => { vi.advanceTimersByTime(DARK_4B_MS - 1); });
    expect(dark(container)).toBe(true);
    act(() => { vi.advanceTimersByTime(2); });
    expect(dark(container)).toBe(false);
    act(() => useDesktop.getState().darken4B());
    expect(dark(container)).toBe(false);
    hr.unmount();
  });

  it('the Address confirm button triggers it, other rows do not, and reduced motion still gets it', () => {
    reduced(true);
    const { container } = render(<Wallpaper />);
    let values: Record<string, string> = {};
    const setValues = (f: unknown) => { values = typeof f === 'function' ? (f as (v: typeof values) => typeof values)(values) : (f as typeof values); };
    render(<HrPage values={values} setValues={setValues as never} />);
    const buttons = screen.getAllByRole('button', { name: /: (Preferred name|Desk code)$/ });
    act(() => buttons[0]!.click());
    expect(dark(container)).toBe(false);
    act(() => screen.getByRole('button', { name: /: Address$/ }).click());
    expect(dark(container)).toBe(true);
    expect(container.querySelector('[data-wp="4b-dark"]')).not.toBeNull();
  });
});

describe('the 1974 fall', () => {
  const fall = (to: number) => { act(() => useGame.setState({ exposure: to })); };

  it('the first two falls are the red bands, the third is a hard cut for 400 ms', () => {
    const { container } = render(<Desktop />);
    const d = container.querySelector('.desktop')!;
    fall(1);
    expect(d.getAttribute('data-glitch')).toBe('true');
    act(() => { vi.advanceTimersByTime(ERA_GLITCH_MS + 1); });
    fall(2);
    expect(d.getAttribute('data-glitch')).toBe('true');
    act(() => { vi.advanceTimersByTime(ERA_GLITCH_MS + 1); });
    fall(3);
    expect(d.getAttribute('data-glitch')).toBe('cut');
    act(() => { vi.advanceTimersByTime(ERA_CUT_MS - 1); });
    expect(d.getAttribute('data-glitch')).toBe('cut');
    act(() => { vi.advanceTimersByTime(2); });
    expect(d.hasAttribute('data-glitch')).toBe(false);
  });

  it('reduced motion has no fall at all', () => {
    reduced(true);
    const { container } = render(<Desktop />);
    fall(3);
    expect(container.querySelector('.desktop')!.hasAttribute('data-glitch')).toBe(false);
  });
});
