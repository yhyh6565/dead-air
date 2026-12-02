import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { FINAL_LETTER } from '../data/letters';
import { getLetter } from '../data/lookup';
import { fill } from '../data/fill';
import { RevealLine } from '../effects/RevealLine';
import { BreakText, BREAK_MAX_LETTERS } from '../effects/BreakText';
import { captureDesk, playFlood } from '../effects/flood';
import { floodText } from '../state/rules';
import { NightWindow } from '../ui/NightWindow';
import { LABELS } from './labels';

/** True once `ms` have passed since mount. */
function useAfter(ms: number): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDone(true), ms); return () => clearTimeout(t); }, [ms]);
  return done;
}

const WINDOW_DELAY_MS = 3000;

/**
 * Approve and Reject remove the card that had focus. Once React has drawn the result, if focus fell to the page,
 * move it to the next inbox row, or to the letter view when the inbox is empty. A refused action leaves focus alone.
 */
function settleFocus(from: HTMLElement | null) {
  const win = from?.closest<HTMLElement>('[data-window]') ?? document;
  window.setTimeout(() => {
    const a = document.activeElement;
    if (a && a !== document.body && a.isConnected) return;
    (win.querySelector<HTMLElement>('.desk-row') ?? win.querySelector<HTMLElement>('.desk-letter'))?.focus();
  }, 0);
}

/** Rejecting the 4B letter removes the button that had focus: put focus on Sign out. */
function SignOutOnly({ onClick }: { onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return (
    <section className="desk-letter" data-empty="true">
      <button ref={ref} type="button" className="desk-btn" onClick={onClick}>{LABELS.signOut}</button>
    </section>
  );
}

export function LetterView() {
  const act = useGame((g) => g.act);
  const stamps = useGame((g) => g.stamps);
  const selected = useGame((g) => g.selected);
  const rejected4B = useGame((g) => g.rejected4B);
  const persona = useGame((g) => g.persona);
  const approve = useGame((g) => g.approve);
  const reject = useGame((g) => g.reject);
  const signOut = useGame((g) => g.signOut);
  const markRevealed = useGame((g) => g.markRevealed);
  const showWindow = useAfter(WINDOW_DELAY_MS);

  /** v6 M2: approving a letter whose hidden line was never read floods the desk with that line. */
  const onApprove = (id: string, from: HTMLElement | null) => {
    const g = useGame.getState();
    const raw = floodText(getLetter(id), g.revealed, g.floodCount);
    const snap = raw === null ? null : captureDesk(); // before Approve changes the desk
    const first = g.floodCount === 0;
    const ok = approve(id);
    settleFocus(from);
    if (!ok || raw === null || !snap) return;
    useGame.getState().beginFlood();
    playFlood(snap, fill(raw, persona), { first, onDone: () => useGame.getState().endFlood() });
  };

  if (act === 4 && rejected4B) {
    return <SignOutOnly onClick={signOut} />;
  }
  const letter = act === 4 ? FINAL_LETTER : selected ? getLetter(selected) : undefined;
  if (!letter) {
    return (
      <section className="desk-letter" data-empty="true" tabIndex={-1}>
        <p className="desk-muted">{LABELS.noLetter}</p>
      </section>
    );
  }
  let budget = BREAK_MAX_LETTERS; // only the first 200 characters of the body may break
  const final = act === 4;
  const card = (
    <section className="desk-letter" aria-label={fill(letter.sender, persona)}>
      <dl className="desk-letter__head">
        <div><dt>{LABELS.from}</dt><dd>{fill(letter.sender, persona)}</dd></div>
        <div><dt>{LABELS.sent}</dt><dd className="mono">{stamps[letter.id] ?? letter.sentAt}</dd></div>
        <div><dt>{LABELS.sentFrom}</dt><dd>{fill(letter.sentFrom, persona)}</dd></div>
      </dl>
      <div className="desk-letter__body">
        {letter.lines.map((line) => {
          const text = line.hidden ? '' : fill(line.text, persona);
          const limit = Math.max(0, budget);
          budget -= text.length;
          return (
          <p key={line.id}>
            {line.hidden ? (
              <RevealLine id={line.id} surface={fill(line.text, persona)} hidden={fill(line.hidden, persona)} onReveal={() => markRevealed(line.id)} />
            ) : (
              <BreakText text={text} limit={limit} />
            )}
          </p>
          );
        })}
      </div>
      <div className="desk-letter__actions">
        <button type="button" className="desk-btn" onClick={(e) => { const from = e.currentTarget; reject(letter.id); settleFocus(from); }}>{LABELS.reject}</button>
        <button type="button" className="desk-btn desk-btn--primary" onClick={(e) => onApprove(letter.id, e.currentTarget)}>{LABELS.approve}</button>
      </div>
    </section>
  );
  if (!final) return card;
  return (
    <div className="desk-final">
      {card}
      {showWindow && <NightWindow className="desk-final__window" label={LABELS.windowAlt} />}
    </div>
  );
}
