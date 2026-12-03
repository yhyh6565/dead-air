import { useEffect } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { AWAY_MIN_MS, TITLE_AWAY, TITLE_BASE } from '../data/timings';

const mmss = (ms: number): string => {
  const t = Math.min(59 * 60 + 59, Math.floor(ms / 1000));
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

/**
 * The computer notices the tab. While the tab is hidden during the shift the title is TITLE_AWAY; it is restored on return.
 * Back after AWAY_MIN_MS or more, one Directory banner notes the absence. It changes no game state and asks for no permission.
 * Time comes from Date.now at hide and return, so a throttled background tab cannot make the number wrong.
 */
export function useTabWatch(): void {
  useEffect(() => {
    let hiddenAt: number | null = null;
    const onChange = () => {
      const g = useGame.getState();
      if (document.hidden) {
        if (g.phase === 'desk') {
          hiddenAt = Date.now();
          document.title = TITLE_AWAY;
        }
        return;
      }
      document.title = TITLE_BASE;
      const since = hiddenAt;
      hiddenAt = null;
      if (since === null || g.phase !== 'desk') return;
      const away = Date.now() - since;
      if (away < AWAY_MIN_MS) return;
      useDesktop.getState().pushBanner({
        app: 'Directory',
        from: `ND-0${Math.max(1, g.deskCode - 1)} (deactivated)`,
        text: `Desk idle ${mmss(away)}. Nobody signed out.`,
        target: 'browser',
        page: 'team',
      });
    };
    document.addEventListener('visibilitychange', onChange);
    return () => {
      document.removeEventListener('visibilitychange', onChange);
      if (!document.hidden) document.title = TITLE_BASE;
    };
  }, []);
}
