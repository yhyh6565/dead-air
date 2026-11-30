// Three endings. Plain on purpose: no ending explains what happened.
import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { ENDINGS, ARCHIVE, type Transcript } from '../data/endings';
import { FINAL_LETTER } from '../data/letters';
import { LADDER } from '../data/ladder';
import { STAFF } from '../data/staff';
import { SITE } from '../data/site';
import { fill } from '../data/fill';
import { useReducedMotion } from '../effects/useReducedMotion';
import { ENDING_LABELS as L, LINE_MS, SILENCE_MS } from './labels';
import { Wordmark } from '../ui/Wordmark';
import { NightWindow } from '../ui/NightWindow';
import '../public/public.css';
import './endings.css';

/** Focus the element when it appears. */
function useFocusOnMount<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => { ref.current?.focus(); }, []);
  return ref;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div data-surface="public" className="end-fade">
      <div className="pub-wrap">
        <div className="pub-brand"><Wordmark /></div>
        <main className="pub-main">{children}</main>
      </div>
    </div>
  );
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
  return <main data-surface="desk" className="end-silence" aria-hidden="true" />;
}

function Transcripts({ items }: { items: Transcript[] }) {
  return (
    <>
      {items.map((t, i) => (
        <article key={i} className="pub-card pub-transcript">
          <h3>{t.title} <small>{t.date}</small></h3>
          {t.lines.map((l, j) => (
            <p key={j}><time>{l.at}</time><span>{l.text}</span></p>
          ))}
        </article>
      ))}
    </>
  );
}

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
    <Shell>
      <section aria-labelledby="end-h">
        <h2 id="end-h" ref={h} tabIndex={-1}>{SITE.sendLetterTitle}</h2>
        <NightWindow className="end-window" label={L.windowAlt} />
        {ENDINGS.home.lines.map((t, i) => <p key={i} className="pub-ok" role="status">{fill(t, persona)}</p>)}
        <NewShiftButton label={ENDINGS.home.newShiftLabel} />
      </section>
    </Shell>
  );
}

function DeadAir() {
  const ready = useAfterSilence();
  const h = useFocusOnMount<HTMLHeadingElement>();
  if (!ready) return <Silence />;
  return (
    <Shell>
      <section aria-labelledby="end-h">
        <h2 id="end-h" ref={h} tabIndex={-1}>{SITE.archiveTitle}</h2>
        <Transcripts items={[ENDINGS.deadair.transcript, ...ARCHIVE]} />
        <NewShiftButton label={ENDINGS.deadair.newShiftLabel} focus={false} />
      </section>
    </Shell>
  );
}

function StaffList() {
  const deskCode = useGame((g) => g.deskCode);
  const persona = useGame((g) => g.persona);
  const retry = useGame((g) => g.retry);
  const h = useFocusOnMount<HTMLHeadingElement>();
  const status = ENDINGS.missing.staffStatus;
  const initial = (persona.name || '').trim().charAt(0);
  return (
    <Shell>
      <section aria-labelledby="end-h">
        <h2 id="end-h" ref={h} tabIndex={-1}>{SITE.staffLinkLabel}</h2>
        <table className="end-staff">
          <thead>
            <tr>
              <th scope="col">{L.staffCode}</th>
              <th scope="col">{L.staffName}</th>
              <th scope="col">{L.staffStatus}</th>
            </tr>
          </thead>
          <tbody>
            {STAFF.map((s) => (
              <tr key={s.code}><th scope="row">{s.code}</th><td>{s.name}</td><td>{status}</td></tr>
            ))}
            <tr>
              <th scope="row">ND-0{deskCode}</th>
              <td>{initial ? `${initial}.` : ''}</td>
              <td>
                <span className="end-staff__flip">
                  <span className="end-staff__flip-old" aria-hidden="true">{L.onShift}</span>
                  <span className="end-staff__flip-new">{status}</span>
                </span>
              </td>
            </tr>
          </tbody>
        </table>
        <button type="button" className="pub-btn" onClick={retry}>
          {fill(ENDINGS.missing.continueLabel.replaceAll('{desk}', `ND-0${deskCode + 1}`), persona)}
        </button>
      </section>
    </Shell>
  );
}

function Missing() {
  const reduced = useReducedMotion();
  const aired = useGame((g) => g.aired);
  const persona = useGame((g) => g.persona);
  const [shown, setShown] = useState(1);
  const [staff, setStaff] = useState(false);
  const ref = useFocusOnMount<HTMLElement>();

  // The letter that was read: the 4B letter if it was approved, else the exposure-5 letter.
  const final = aired.includes(FINAL_LETTER.id);
  const l5 = LADDER.find((x) => x.level === 5)!;
  const letter = final
    ? { sender: FINAL_LETTER.sender, from: FINAL_LETTER.sentFrom, lines: FINAL_LETTER.lines.map((x) => x.text) }
    : { sender: l5.sender, from: l5.sentFrom, lines: [l5.text] };

  useEffect(() => {
    // Reduced motion: the whole letter at once (no line-by-line reveal), then the staff list after a pause.
    // The letter is the payoff, so it is never skipped.
    if (reduced) {
      setShown(letter.lines.length);
      const t = setTimeout(() => setStaff(true), LINE_MS * 3);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => (shown < letter.lines.length ? setShown(shown + 1) : setStaff(true)), LINE_MS);
    return () => clearTimeout(t);
  }, [reduced, shown, letter.lines.length]);

  if (staff) return <StaffList />;
  return (
    <main data-surface="desk" className="end-desk">
      <h1 className="sr-only">{SITE.station}</h1>
      <div className="end-desk__top"><span className="end-onair">{L.onAir}</span></div>
      <article ref={ref} className="end-letter" tabIndex={-1} aria-label={L.letterRegion} aria-live="polite">
        <dl>
          <div><dd>{fill(letter.sender, persona)}</dd></div>
          <div><dd>{letter.from}</dd></div>
        </dl>
        {letter.lines.slice(0, shown).map((t, i) => <p key={i} className="end-fade">{fill(t, persona)}</p>)}
      </article>
    </main>
  );
}

export function EndingScreen() {
  const ending = useGame((g) => g.ending);
  if (ending === 'missing') return <Missing />;
  if (ending === 'home') return <Home />;
  if (ending === 'deadair') return <DeadAir />;
  return null;
}
