import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startDesktopBridge } from '../../src/state/desktopBridge';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';

const g = () => useGame.getState();
const d = () => useDesktop.getState();
let stop: () => void;
const frame = () => vi.advanceTimersByTime(20);

beforeEach(() => {
  vi.useFakeTimers();
  g().newShift();
  d().resetAll();
  stop = startDesktopBridge();
  frame();
});
afterEach(() => {
  stop();
  vi.useRealTimers();
});

const signedIn = () => {
  g().goTo('signin');
  frame();
  g().signIn();
  frame();
};

describe('bridge: phase to windows and page', () => {
  it('page follows the phase', () => {
    g().goTo('hr');
    frame();
    expect(d().page).toBe('hr');
    g().goTo('signin');
    frame();
    expect(d().page).toBe('signin');
  });

  it('sign-in closes Mail and Browser, opens Desk and Chat, focuses Desk, delivers nd06 once after 1.2 s', () => {
    d().openWindow('mail');
    d().openWindow('browser');
    signedIn();
    expect(d().open).toEqual(['desk', 'chat']);
    expect(d().z.at(-1)).toBe('desk');
    expect(d().page).toBe('home');
    expect(d().notes.nd06).toBeUndefined();
    vi.advanceTimersByTime(1200);
    expect(d().notes.nd06).toBeDefined();
    expect(d().banners).toHaveLength(1);
    d().dismissBanner();
    useGame.setState({ phase: 'signin' });
    frame();
    g().signIn();
    frame();
    vi.advanceTimersByTime(1300);
    expect(d().banners).toHaveLength(0);
  });

  it('an act jump delivers nd06 without a banner', () => {
    g().jumpTo(2, 0);
    frame();
    vi.advanceTimersByTime(1300);
    expect(d().notes.nd06).toBeDefined();
    expect(d().banners).toHaveLength(0);
  });

  it('does nothing while locked, then catches up', () => {
    useGame.setState({ locked: true });
    signedIn();
    expect(d().open).toEqual([]);
    useGame.setState({ locked: false });
    frame();
    expect(d().open).toEqual(['desk', 'chat']);
  });
});

describe('bridge: notes', () => {
  it('delivers a due note once, from the signals', () => {
    signedIn();
    useGame.setState({ clock: 75 });
    frame();
    expect(d().notes.nd01).toBeDefined();
    const at = d().notes.nd01!.at;
    useGame.setState({ clock: 90 });
    frame();
    expect(d().notes.nd01!.at).toBe(at);
  });

  it('maps scrollUps to nd04 and loud noise to nd05', () => {
    signedIn();
    g().noteScrollBack();
    frame();
    expect(d().notes.nd04).toBeUndefined();
    g().noteScrollBack();
    frame();
    expect(d().notes.nd04).toBeDefined();
    useGame.setState({ log: { ...g().log, noiseEvents: 1 } });
    frame();
    expect(d().notes.nd05).toBeDefined();
  });

  it('nd07 arrives at sign-in from desk code 8', () => {
    useGame.setState({ deskCode: 8 });
    frame();
    signedIn();
    expect(d().notes.nd07).toBeDefined();
  });
});

describe('bridge: retry and endings', () => {
  it('a rising desk code keeps notes and clears banners', () => {
    signedIn();
    vi.advanceTimersByTime(1300);
    expect(d().banners).toHaveLength(1);
    useGame.setState({ deskCode: g().deskCode + 1 });
    frame();
    // The old banner is gone; desk code 8 brings nd07 in.
    expect(d().banners.map((b) => b.text)).toEqual(['handoff-ND-07.txt added.']);
    expect(d().notes.nd06).toBeDefined();
  });

  it('an ending shows its page, then 2.5 s later only the Browser is left', () => {
    signedIn();
    useGame.setState({ phase: 'ending', ending: 'missing' });
    frame();
    expect(d().page).toBe('team');
    expect(d().open).toContain('desk');
    vi.advanceTimersByTime(2500);
    expect(d().open).toEqual(['browser']);
  });

  it('ending to public resets the desktop', () => {
    signedIn();
    vi.advanceTimersByTime(1300);
    useGame.setState({ phase: 'ending', ending: 'home' });
    frame();
    expect(d().page).toBe('send');
    g().newShift();
    frame();
    expect(d().notes).toEqual({});
    expect(d().open).toEqual([]);
  });
});
