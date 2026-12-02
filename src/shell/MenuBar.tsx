import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { formatClock, listeners, menuClockMin, preludeClock } from '../state/format';
import { SoundToggle } from '../audio/SoundToggle';
import { APP_NAME, SHELL } from './labels';
import '../effects/effects.css';

const VU_SEGMENTS = Array.from({ length: 12 }, (_, i) => i);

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

export function MenuBar() {
  const phase = useGame((g) => g.phase);
  const onDesk = phase === 'desk' || phase === 'ending';
  const ended = phase === 'ending';
  // The desk is off air at an ending: ON AIR unlit, no listener count, no mic meter.
  const onAir = useGame((g) => g.phase === 'desk' && g.act >= 2);
  const deskCode = useGame((g) => g.deskCode);
  const count = useGame((g) => (g.phase === 'desk' && g.act >= 2 ? listeners(g.clock, g.exposure) : null));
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
      {onDesk && (
        <>
          {!ended && <span className="vu" data-testid="vu">
            <span className="vu-label">{SHELL.mic}</span>
            <span className="vu__segs" aria-hidden="true">
              {VU_SEGMENTS.map((i) => <span key={i} className="vu__seg" style={{ '--i': i } as React.CSSProperties} />)}
            </span>
          </span>}
          <span className="menubar__onair" data-lit={onAir ? 'true' : 'false'}>
            {SHELL.onAir}<span className="sr-only">: {onAir ? SHELL.live : SHELL.off}</span>
          </span>
          {count !== null && (
            <span className="menubar__listeners" data-testid="listeners">
              <span className="vu-label">{SHELL.listening}</span>{' '}
              <span className="mono">{count.toLocaleString('en-US')}</span>
            </span>
          )}
        </>
      )}
      <SoundToggle inline />
      {onDesk && <span className="menubar__code mono">ND-0{deskCode}</span>}
      <MenuClock />
    </header>
  );
}
