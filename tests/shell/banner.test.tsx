import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { BannerHost } from '../../src/shell/BannerHost';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { reset } from './helpers';

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  window.matchMedia = (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  reset();
  useGame.getState().signIn();
});
afterEach(() => { cleanup(); vi.useRealTimers(); });

const push = (text: string, extra = {}) => act(() => useDesktop.getState().pushBanner({ app: 'Chat', text, target: 'chat', ...extra }));
const shown = () => [...document.querySelectorAll('.banner__text')].map((e) => e.textContent);

describe('BannerHost', () => {
  it('shows one at a time for 6 s, then the next', () => {
    render(<BannerHost />);
    push('first'); push('second');
    expect(shown()).toEqual(['first']);
    act(() => { vi.advanceTimersByTime(6_100); });
    expect(shown()).toEqual(['second']);
    act(() => { vi.advanceTimersByTime(6_100); });
    expect(shown()).toEqual([]);
  });

  it('stays 10 s under reduced motion', () => {
    window.matchMedia = (() => ({ matches: true, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    render(<BannerHost />);
    push('slow');
    act(() => { vi.advanceTimersByTime(9_000); });
    expect(shown()).toEqual(['slow']);
    act(() => { vi.advanceTimersByTime(1_200); });
    expect(shown()).toEqual([]);
  });

  it('never takes focus and is not in the tab order; the layer is a polite live region', () => {
    const { container } = render(<BannerHost />);
    const before = document.activeElement;
    push('quiet');
    expect(document.activeElement).toBe(before);
    expect(container.querySelector('.banner')!.getAttribute('tabindex')).toBe('-1');
    expect(container.querySelector('[aria-live="polite"]')).toBeTruthy();
  });

  it('a new banner waits while the screen is locked, and starts when it frees', () => {
    render(<BannerHost />);
    act(() => useGame.setState({ locked: true }));
    push('held');
    expect(shown()).toEqual([]);
    act(() => { vi.advanceTimersByTime(20_000); });
    expect(useDesktop.getState().banners).toHaveLength(1);
    act(() => useGame.setState({ locked: false }));
    expect(shown()).toEqual(['held']);
  });

  it('pressing it brings the target forward, sets the folder, and dismisses', () => {
    render(<BannerHost />);
    push('moved', { app: 'Trash', target: 'files', folder: 'trash' });
    fireEvent.click(document.querySelector('.banner')!);
    const d = useDesktop.getState();
    expect(d.open).toContain('files');
    expect(d.folder).toBe('trash');
    expect(d.banners).toHaveLength(0);
  });

  it('Directory banners still show in Act 3; other banners are dropped by the store', () => {
    render(<BannerHost />);
    act(() => useGame.getState().jumpTo(3, 0));
    push('dropped');
    push('PR-02 is no longer active.', { app: 'Directory', target: 'browser', page: 'team' });
    expect(shown()).toEqual(['PR-02 is no longer active.']);
  });
});
