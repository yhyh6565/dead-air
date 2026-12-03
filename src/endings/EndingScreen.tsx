// Three endings, shown inside the Browser window. Plain on purpose: no ending explains what happened.
import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { ENDINGS, ARCHIVE } from '../data/endings';
import { FINAL_LETTER } from '../data/letters';
import { LADDER } from '../data/ladder';
import { SITE } from '../data/site';
import { fill } from '../data/fill';
import { useReducedMotion } from '../effects/useReducedMotion';
import { ENDING_LABELS as L, LATE_LINE_MS, LINE_MS, SILENCE_MS } from './labels';
import { NightWindow } from '../ui/NightWindow';
import { Shell, Transcripts } from '../public/pages';
import { TeamPage } from '../apps/TeamPage';
import '../public/public.css';
import './endings.css';

/** Focus the element when it appears. */
function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return ref;
}

/** A blank pause, then the page. Instant under reduced motion. */
function useAfterSilence(): boolean {
  const reduced = useReducedMotion();
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (reduced) return;
    const t = setTimeout(() => setDone(true), SILENCE_MS);
    return () => clearTimeout(t);
  }, [reduced]);
  return reduced || done;
}

function Silence() {
  return <div className="end-silence" aria-hidden="true" />;
}

const NoHead = <header className="pub-head"><h1 className="sr-only">{SITE.station}</h1></header>;

function NewShiftButton({ label, focus = true }: { label: string; focus?: boolean }) {
  const newShift = useGame((g) => g.newShift);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (focus) ref.current?.focus(); }, [focus]);
  return <button ref={ref} type="button" className="pub-btn" onClick={newShift}>{label}</button>;
}

function Home() {
  const persona = useGame((g) => g.persona);
  const ready = useAfterSilence();
  const h = useFocusOnMount<HTMLHeadingElement>();
  if (!ready) return <Silence />;
  return (
    <Shell head={NoHead}>
      <section aria-labelledby="end-h" className="end-fade">
        <h2 id="end-h" ref={h} tabIndex={-1}>{SITE.sendLetterTitle}</h2>
        <NightWindow className="end-window" label={L.windowAlt} />
        {ENDINGS.home.lines.map((t, i) => <p key={i} className="pub-ok" role="status">{fill(t, persona)}</p>)}
        <NewShiftButton label={ENDINGS.home.newShiftLabel} />
      </section>
    </Shell>
  );
}

function DeadAir() {
  const persona = useGame((g) => g.persona);
  const ready = useAfterSilence();
  const [late, setLate] = useState(false);
  const h = useFocusOnMount<HTMLHeadingElement>();
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => setLate(true), LATE_LINE_MS);
    return () => clearTimeout(t);
  }, [ready]);
  if (!ready) return <Silence />;
  const { transcript, late: lateLine } = ENDINGS.deadair;
  const tonight = late
    ? { ...transcript, lines: [...transcript.lines, { ...lateLine, text: fill(lateLine.text, persona) }] }
    : transcript;
  return (
    <Shell head={NoHead}>
      <section aria-labelledby="end-h" className="end-fade">
        <h2 id="end-h" ref={h} tabIndex={-1}>{SITE.archiveTitle}</h2>
        <div className={late ? 'end-late' : undefined}><Transcripts items={[tonight, ...ARCHIVE]} /></div>
        <NewShiftButton label={ENDINGS.deadair.newShiftLabel} focus={false} />
      </section>
    </Shell>
  );
}

function NextDesk() {
  const deskCode = useGame((g) => g.deskCode);
  const persona = useGame((g) => g.persona);
  const retry = useGame((g) => g.retry);
  const ref = useRef<HTMLButtonElement>(null);
  useEffect(() => { ref.current?.focus(); }, []); // it appears after the letter and the pause: focus lands on it
  return (
    <div className="end-footer">
      <button ref={ref} type="button" className="pub-btn" onClick={retry}>
        {fill(ENDINGS.missing.continueLabel.replaceAll('{desk}', `ND-0${deskCode + 1}`), persona)}
      </button>
    </div>
  );
}

function Missing() {
  const reduced = useReducedMotion();
  const aired = useGame((g) => g.aired);
  const persona = useGame((g) => g.persona);
  const [shown, setShown] = useState(1);
  const [team, setTeam] = useState(false);
  const ref = useFocusOnMount<HTMLElement>();

  // The letter that was read: the 4B letter if it was approved, else the exposure-5 letter.
  const final = aired.includes(FINAL_LETTER.id);
  const l5 = LADDER.find((x) => x.level === 5)!;
  const letter = final
    ? { sender: FINAL_LETTER.sender, from: FINAL_LETTER.sentFrom, lines: FINAL_LETTER.lines.map((x) => x.text) }
    : { sender: l5.sender, from: l5.sentFrom, lines: [l5.text] };

  useEffect(() => {
    // Reduced motion: the whole letter at once (no line-by-line reveal), then the Team page after a pause.
    // The letter is the payoff, so it is never skipped.
    if (reduced) {
      setShown(letter.lines.length);
      const t = setTimeout(() => setTeam(true), LINE_MS * 3);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => (shown < letter.lines.length ? setShown(shown + 1) : setTeam(true)), LINE_MS);
    return () => clearTimeout(t);
  }, [reduced, shown, letter.lines.length]);

  if (team) return <TeamPage ending><NextDesk /></TeamPage>;
  return (
    <div className="end-desk">
      <h1 className="sr-only">{SITE.station}</h1>
      <div className="end-desk__top"><span className="end-onair">{L.onAir}</span></div>
      <article ref={ref} className="end-letter" tabIndex={-1} aria-label={L.letterRegion} aria-live="polite">
        <dl>
          <div><dd>{fill(letter.sender, persona)}</dd></div>
          <div><dd>{letter.from}</dd></div>
        </dl>
        {letter.lines.slice(0, shown).map((t, i) => <p key={i} className="end-fade">{fill(t, persona)}</p>)}
      </article>
    </div>
  );
}

export function EndingScreen() {
  const ending = useGame((g) => g.ending);
  if (ending === 'missing') return <Missing />;
  if (ending === 'home') return <Home />;
  if (ending === 'deadair') return <DeadAir />;
  return null;
}
