import { useEffect } from 'react';
import { useGame } from '../state/store';
import { startTicker } from '../state/ticker';
import { formatClock, listeners } from '../state/format';
import { Inbox } from './Inbox';
import { LetterView } from './LetterView';
import { Slot } from './Slot';
import { OnAirCaption } from './OnAirCaption';
import { ClockWheel } from './ClockWheel';
import { LABELS } from './labels';
import { SHELL } from '../shell/labels';
import './desk.css';
import './era.css';

const VU_SEGMENTS = Array.from({ length: 12 }, (_, i) => i);

/** The Desk window: the job. Inbox, letter, Next-on-air slot, and the shift clock. Chat, Notes and the rest are other windows. */
export function Desk() {
  const act = useGame((g) => g.act);
  const minute = useGame((g) => Math.floor(g.clock));
  const time = formatClock(minute);
  const code = useGame((g) => `ND-${String(g.deskCode).padStart(2, '0')}`);

  // Station state lives here, not in the OS menu bar. Off air at an ending: ON AIR unlit, no listener count, no mic meter.
  const phase = useGame((g) => g.phase);
  const onAir = phase === 'desk' && act >= 2;
  const count = useGame((g) => (g.phase === 'desk' && g.act >= 2 ? listeners(g.clock, g.exposure) : null));

  // The one rAF loop is shared (state/ticker.ts).
  useEffect(() => startTicker(), []);

  const final = act === 4;
  return (
    <div data-surface="desk" className="desk">
      <header className="desk-head">
        <h1 className="sr-only">{LABELS.deskTitle}</h1>
        <p className="desk-head__id" aria-hidden="true">
          <span className="desk-head__studio">{LABELS.studio}</span>
          <span className="desk-head__code mono" data-testid="desk-code">{code}</span>
        </p>
        <span className="desk-onair" data-lit={onAir ? 'true' : 'false'}>
          {SHELL.onAir}<span className="sr-only">: {onAir ? SHELL.live : SHELL.off}</span>
        </span>
        {count !== null && (
          <span className="desk-listeners" data-testid="listeners" aria-label={`${SHELL.listening} ${count.toLocaleString('en-US')}`}>
            <span aria-hidden="true" className="vu-label">{SHELL.listening}</span>
            <span aria-hidden="true" className="mono">{count.toLocaleString('en-US')}</span>
          </span>
        )}
        {phase === 'desk' && (
          <span className="vu" data-testid="vu">
            <span className="vu-label">{SHELL.mic}</span>
            <span className="vu__segs" aria-hidden="true">
              {VU_SEGMENTS.map((i) => <span key={i} className="vu__seg" style={{ '--i': i } as React.CSSProperties} />)}
            </span>
          </span>
        )}
        <ClockWheel clock={minute} />
        <p className="desk-head__clock mono" data-testid="shift-clock">{LABELS.shiftClock} {time}</p>
      </header>
      <div className="desk-grid" data-final={final ? 'true' : undefined}>
        {!final && <Inbox />}
        <div className="desk-centre">
          {!final && <Slot />}
          {!final && <OnAirCaption />}
          <LetterView />
        </div>
      </div>
    </div>
  );
}
