import { useEffect } from 'react';
import { useGame } from '../state/store';
import { startTicker } from '../state/ticker';
import { formatClock } from '../state/format';
import { Inbox } from './Inbox';
import { LetterView } from './LetterView';
import { Slot } from './Slot';
import { LABELS } from './labels';
import './desk.css';
import './era.css';

/** The Desk window: the job. Inbox, letter, Next-on-air slot, and the shift clock. Chat, Notes and the rest are other windows. */
export function Desk() {
  const act = useGame((g) => g.act);
  const time = useGame((g) => formatClock(g.clock));

  // The one rAF loop is shared (state/ticker.ts).
  useEffect(() => startTicker(), []);

  const final = act === 4;
  return (
    <div data-surface="desk" className="desk">
      <header className="desk-head">
        <h1 className="sr-only">{LABELS.deskTitle}</h1>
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
