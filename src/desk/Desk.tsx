import { useEffect } from 'react';
import { useGame } from '../state/store';
import { TopBar } from './TopBar';
import { Inbox } from './Inbox';
import { LetterView } from './LetterView';
import { Slot } from './Slot';
import { LABELS } from './labels';
import './desk.css';

export function Desk() {
  const act = useGame((g) => g.act);

  // The one rAF loop. It drives the store clock.
  useEffect(() => {
    let id = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(now - last, 250); // a background tab must not jump the clock
      last = now;
      useGame.getState().tick(dt);
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, []);

  const final = act === 4;
  return (
    <main data-surface="desk" className="desk">
      <TopBar />
      <div className="desk-grid" data-final={final ? 'true' : undefined}>
        {!final && <Inbox />}
        <div className="desk-centre">
          {!final && <Slot />}
          <LetterView />
        </div>
        <aside className="desk-chat" aria-label={LABELS.chat}>
          <h2 className="desk-h">{LABELS.chat}</h2>
        </aside>
        <div className="desk-tabs">
          <button type="button" disabled title={LABELS.soon}>{LABELS.handoff}</button>
          <button type="button" disabled title={LABELS.soon}>{LABELS.staff}</button>
        </div>
      </div>
    </main>
  );
}
