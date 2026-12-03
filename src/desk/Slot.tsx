import { useEffect, useRef } from 'react';
import { useGame } from '../state/store';
import { getLetter } from '../data/lookup';
import { fill } from '../data/fill';
import { ACTS } from '../data/timings';
import { LABELS } from './labels';
import { BACK_TIMER_HOT_S, backTimer, mmss } from './log';

const barOf = (g: { act: number; barLeft: number }) => {
  const ms = g.act === 2 || g.act === 3 ? ACTS[g.act].barMs : 0;
  return ms > 0 ? Math.max(0, Math.min(1, g.barLeft / ms)) : 0;
};

export function Slot() {
  const act = useGame((g) => g.act);
  const slot = useGame((g) => g.slot);
  const refusedAt = useGame((g) => g.refusedAt);
  const persona = useGame((g) => g.persona);
  const rejectSlot = useGame((g) => g.rejectSlot);
  const ref = useRef<HTMLDivElement>(null);
  const countRef = useRef<HTMLSpanElement>(null);
  const live = act === 2 || act === 3;

  // The bar changes every frame: write the CSS variable, do not re-render.
  useEffect(() => {
    const set = (g: { act: number; barLeft: number }) => {
      const b = barOf(g);
      ref.current?.style.setProperty('--bar', String(b));
      // Pulse under 20%: a data attribute that flips once, so React never renders per frame.
      const low = b > 0 && b < 0.2;
      if (ref.current && (ref.current.dataset.low === 'true') !== low) ref.current.dataset.low = low ? 'true' : 'false';
      // Back-timer: whole seconds left on the bar. Written to the node only when the second changes.
      const c = countRef.current;
      if (c) {
        const s = backTimer(g.barLeft);
        const text = mmss(s);
        if (c.textContent !== text) c.textContent = text;
        const hot = s > 0 && s <= BACK_TIMER_HOT_S;
        if ((c.dataset.hot === 'true') !== hot) c.dataset.hot = hot ? 'true' : 'false';
      }
    };
    set(useGame.getState());
    return useGame.subscribe(set);
  }, [live]);

  const letter = slot ? getLetter(slot) : undefined;
  return (
    <div
      ref={ref}
      className="desk-slot"
      data-greyed={live ? undefined : 'true'}
      data-act={act}
      data-shake={refusedAt ? refusedAt : undefined}
    >
      {/* key restarts the shake animation each time refusedAt changes */}
      <div className="desk-slot__inner" key={refusedAt}>
        <span className="desk-slot__label">{LABELS.nextOnAir}</span>
        <span className="desk-slot__letter" data-testid="slot-letter" role="status">
          <span className="sr-only">{LABELS.nextOnAir}: </span>
          {letter ? fill(letter.sender, persona) : LABELS.emptySlot}
        </span>
        {live && <span className="desk-slot__count mono" data-testid="slot-count" data-hot="false" aria-hidden="true" ref={countRef}>0:00</span>}
        {live && <span className="desk-slot__track" aria-hidden="true"><span className="desk-slot__bar" /></span>}
        {live && letter && (
          <button type="button" className="desk-btn" onClick={rejectSlot}>{LABELS.pullBack}</button>
        )}
      </div>
    </div>
  );
}
