import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { formatClock, menuClockMin, preludeClock } from '../state/format';
import { SoundToggle } from '../audio/SoundToggle';
import { APP_NAME, SHELL } from './labels';
import '../effects/effects.css';

function Logo() {
  return (
    <svg className="menubar__logo" viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false">
      <circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="10" cy="10" r="2.6" fill="var(--color-accent-onair)" />
    </svg>
  );
}

/** Workstation clock. Before sign-in it is the prelude clock; after, it follows menuClockMin. */
function MenuClock() {
  const onDesk = useGame((g) => g.phase === 'desk' || g.phase === 'ending');
  // After the last choice the clock reads the time the shift ended, 04:45, in every ending.
  const shifted = useGame((g) => formatClock(g.phase === 'ending' ? 225 : menuClockMin(g.clock, g.exposure)));
  const start = useRef(performance.now());
  const [prelude, setPrelude] = useState(() => preludeClock(0));
  useEffect(() => {
    if (onDesk) return;
    const tick = () => setPrelude(preludeClock(performance.now() - start.current));
    const id = window.setInterval(tick, 5_000);
    return () => window.clearInterval(id);
  }, [onDesk]);
  return (
    <span className="menubar__clock mono" data-testid="menu-clock">
      <span className="menubar__weekday">{SHELL.weekday} </span>
      {onDesk ? shifted : prelude}
    </span>
  );
}

/** The computer's own things only: app name, menus, sound, clock. Station state (ON AIR, listeners, mic) is in the Desk window header. */
export function MenuBar() {
  const app = useDesktop((d) => {
    const top = [...d.z].reverse().find((id) => d.open.includes(id));
    return top ? APP_NAME[top] : SHELL.desktop;
  });
  return (
    <header className="menubar">
      <Logo />
      <span className="menubar__system">{SHELL.system}</span>
      <span className="menubar__app" data-testid="menu-app">{app}</span>
      <span className="menubar__labels" aria-hidden="true">
        {SHELL.menuLabels.map((l) => <span key={l}>{l}</span>)}
      </span>
      <span className="menubar__spacer" />
      <SoundToggle inline />
      <MenuClock />
    </header>
  );
}
