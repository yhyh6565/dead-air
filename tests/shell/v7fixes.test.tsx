import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { SoundPrompt, SOUND_CHOICE_KEY } from '../../src/desk/SoundPrompt';
import { useGame } from '../../src/state/store';
import { useDesktop } from '../../src/state/desktop';
import { startDesktopBridge } from '../../src/state/desktopBridge';
import { SHELL } from '../../src/shell/labels';
import { CONTAM_DELAY_MS, CONTAM_SPAN_MS, CONTAM_GONE_MS } from '../../src/data/timings';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
  vi.unstubAllGlobals();
});

describe('sound sheet on the judge path', () => {
  beforeEach(() => {
    localStorage.removeItem(SOUND_CHOICE_KEY);
    useGame.getState().newShift();
    useGame.getState().signIn();
  });
  it('shows on a normal first visit', () => {
    render(<SoundPrompt />);
    expect(screen.getByRole('group', { name: SHELL.soundPrompt })).toBeTruthy();
  });
  it('does not show with ?press=1 and stores nothing', () => {
    window.history.replaceState(null, '', '/?press=1');
    render(<SoundPrompt />);
    expect(screen.queryByRole('group', { name: SHELL.soundPrompt })).toBeNull();
    expect(localStorage.getItem(SOUND_CHOICE_KEY)).toBeNull();
  });
});

describe('Directory banner when a colleague is deactivated', () => {
  it('shows "PR-02 is no longer active." once, after the burst', () => {
    vi.useFakeTimers();
    const frame = () => vi.advanceTimersByTime(20);
    useGame.getState().newShift();
    useDesktop.getState().resetAll();
    const stop = startDesktopBridge();
    useGame.getState().jumpTo(2, 0);
    frame();
    const dir = () => useDesktop.getState().banners.filter((b) => b.app === 'Directory');
    useGame.setState({ contam: [{ who: 'Dana', elapsed: 1000 }] });
    frame();
    expect(dir()).toHaveLength(0);
    useGame.setState({ contam: [{ who: 'Dana', elapsed: CONTAM_DELAY_MS + CONTAM_SPAN_MS + CONTAM_GONE_MS }] });
    frame();
    expect(dir().map((b) => b.text)).toEqual(['PR-02 is no longer active.']);
    useGame.setState({ contam: [{ who: 'Dana', elapsed: CONTAM_DELAY_MS + CONTAM_SPAN_MS + CONTAM_GONE_MS + 500 }] });
    frame();
    expect(dir()).toHaveLength(1);
    stop();
    vi.useRealTimers();
  });
});
