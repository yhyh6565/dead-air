import { useEffect } from 'react';
import { useGame } from '../state/store';
import { startTicker } from '../state/ticker';
import { formatClock } from '../state/format';
import { Inbox } from './Inbox';
import { LetterView } from './LetterView';
import { Slot } from './Slot';
import { ClockWheel } from './ClockWheel';
import { LABELS } from './labels';
import './desk.css';
import './era.css';

/** The Desk window: the job. Inbox, letter, Next-on-air slot, and the shift clock. Chat, Notes and the rest are other windows. */
export function Desk() {
  const act = useGame((g) => g.act);
  const minute = useGame((g) => Math.floor(g.clock));
  const time = formatClock(minute);
  const code = useGame((g) => `ND-${String(g.deskCode).padStart(2, '0')}`);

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
        <ClockWheel clock={minute} />
        <p className="desk-head__clock mono" data-testid="shift-clock">{LABELS.shiftClock} {time}</p>
      </header>
      <div className="desk-grid" data-final={final ? 'true' : undefined}>
        {!final && <Inbox />}
        <div className="desk-centre">
          {!final && <Slot />}
          <LetterView />
        </div>
      </div>
    </div>
  );
}
