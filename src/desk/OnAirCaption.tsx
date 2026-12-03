import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { getLetter } from '../data/lookup';
import { fill } from '../data/fill';
import { useReducedMotion } from '../effects/useReducedMotion';
import { LABELS } from './labels';

/** Time each line of a read-out stays the current one (about the log's 4 s per line). */
export const CAPTION_LINE_MS = 3200;
/** A line takes at most this long to type; short lines type at CAPTION_CHAR_MS per character. */
const TYPE_MAX_MS = 2400;
const CAPTION_CHAR_MS = 35;
const STEP_MS = 40;

/** What Vic reads: the hidden text where a line has one (what the letter really says), else the surface text. */
export const readLines = (id: string, persona: { name: string; cat: string }): string[] =>
  (getLetter(id)?.lines ?? []).map((l) => fill(l.hidden ?? l.text, persona));

/** Visible text at `t` ms into the read-out: whole earlier lines, the current one typed (or whole when `typed` is off). */
export function captionAt(lines: string[], t: number, typed: boolean): string[] {
  const idx = Math.min(lines.length - 1, Math.floor(t / CAPTION_LINE_MS));
  return lines.slice(0, idx + 1).map((line, i) => {
    if (!typed || i < idx) return line;
    const per = Math.min(CAPTION_CHAR_MS, TYPE_MAX_MS / Math.max(1, line.length));
    return line.slice(0, Math.floor((t - i * CAPTION_LINE_MS) / per));
  });
}

/** On-air caption: types out what Vic reads when a letter airs. Never takes focus or blocks input. */
export function OnAirCaption() {
  const act = useGame((g) => g.act);
  const phase = useGame((g) => g.phase);
  const airedCount = useGame((g) => g.aired.length);
  const lastAired = useGame((g) => g.aired[g.aired.length - 1]);
  const persona = useGame((g) => g.persona);
  const reduced = useReducedMotion();
  const seen = useRef(airedCount);
  const [read, setRead] = useState<{ n: number; id: string } | null>(null);
  const [t, setT] = useState(0);

  useEffect(() => {
    const grew = airedCount > seen.current;
    seen.current = airedCount;
    if (grew && lastAired && phase === 'desk' && (act === 2 || act === 3)) {
      setRead({ n: airedCount, id: lastAired });
      setT(0);
    }
  }, [airedCount, lastAired, act, phase]);

  const lines = read ? readLines(read.id, persona) : [];
  const total = lines.length * CAPTION_LINE_MS;
  useEffect(() => {
    if (!read || total === 0) return;
    const id = window.setInterval(() => setT((x) => (x >= total ? x : x + STEP_MS)), STEP_MS);
    return () => window.clearInterval(id);
  }, [read, total]);

  if (!read || lines.length === 0 || (act !== 2 && act !== 3)) return null;
  const shown = captionAt(lines, t, !reduced);
  const sender = fill(getLetter(read.id)?.sender ?? '', persona);
  const settled = shown.slice(0, -1);
  return (
    <section className="desk-caption" data-testid="on-air-caption" aria-label={LABELS.nowReading}>
      <span className="desk-caption__label">{LABELS.nowReading}: {sender}</span>
      <div className="desk-caption__lines" aria-hidden="true">
        {shown.map((s, i) => <p key={i} data-testid="caption-line">{s}</p>)}
      </div>
      {/* Screen readers get each finished line once, not every typed character. */}
      <p className="sr-only" aria-live="polite">{settled.length > 0 ? settled[settled.length - 1] : ''}</p>
    </section>
  );
}
