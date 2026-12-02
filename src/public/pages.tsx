// The station site pages. The Browser (src/apps/BrowserApp.tsx) shows one at a time; the page value is useDesktop.page.
import { useState, type FormEvent } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import type { BrowserPage } from '../state/desktopTypes';
import { SITE } from '../data/site';
import { PERSONA_FIELDS } from '../data/persona';
import { ARCHIVE } from '../data/endings';
import { Wordmark } from '../ui/Wordmark';
import './public.css';

const NAME_MAX = 20;
const clean = (v: string) => v.trim();
const valid = (v: string) => clean(v).length >= 1 && clean(v).length <= NAME_MAX;

/** Read-only address per page. Home, Archive and Send share the station host. */
export const ADDRESS: Record<BrowserPage, string> = {
  home: 'nightsignal.fm',
  archive: 'nightsignal.fm/archive',
  send: 'nightsignal.fm/send',
  hr: 'staff.nightsignal.fm',
  team: 'staff.nightsignal.fm/team',
  signin: 'desk.nightsignal.fm/sign-in',
};

export function Shell({ head, foot, menu, children }: { head: React.ReactNode; foot?: React.ReactNode; menu?: boolean; children: React.ReactNode }) {
  return (
    <div className="pub-wrap">
      <div className="pub-brand">
        <Wordmark />
        <span className="pub-brand__meta">{SITE.brandMeta}</span>
      </div>
      {menu && <SiteMenu />}
      {head}
      <main className="pub-main">{children}</main>
      {foot}
    </div>
  );
}

/** The site menu: Home, Archive, Send a letter. Staff is the footer link. */
function SiteMenu() {
  const page = useDesktop((d) => d.page);
  const setPage = useDesktop((d) => d.setPage);
  const items: [BrowserPage, string][] = [['home', SITE.navHome], ['archive', SITE.archiveTitle], ['send', SITE.sendLetterTitle]];
  return (
    <nav className="pub-menu" aria-label={SITE.menuLabel}>
      {items.map(([p, label]) => (
        <button key={p} type="button" className="pub-link" aria-current={page === p ? 'page' : undefined} onClick={() => setPage(p)}>{label}</button>
      ))}
    </nav>
  );
}

export function Transcripts({ items }: { items: { date: string; title: string; lines: { at: string; text: string }[] }[] }) {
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

export function ArchivePage() {
  return (
    <Shell menu head={<header className="pub-head"><h1 className="sr-only">{SITE.station}</h1></header>}>
      <section aria-labelledby="archive-h">
        <h2 id="archive-h">{SITE.archiveTitle}</h2>
        {ARCHIVE.length === 0 ? <p>{SITE.archiveEmpty}</p> : <Transcripts items={ARCHIVE} />}
      </section>
    </Shell>
  );
}

export function SendLetter() {
  const [text, setText] = useState('');
  const [thanked, setThanked] = useState(false);
  const submit = (e: FormEvent) => {
    e.preventDefault(); // never sends anything
    setThanked(true);
    setText('');
  };
  return (
    <section aria-labelledby="letter-h">
      <h2 id="letter-h">{SITE.sendLetterTitle}</h2>
      {SITE.sendLetterIntro.map((p, i) => <p key={i}>{p}</p>)}
      <form onSubmit={submit} style={{ display: 'grid', gap: 'var(--space-3)' }}>
        <div>
          <label htmlFor="letter-text">{SITE.sendLetterLabel}</label>
          <textarea id="letter-text" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <button type="submit" className="pub-btn">{SITE.sendLetterSubmit}</button>
      </form>
      {thanked && <p className="pub-ok" role="status">{SITE.sendLetterThanks}</p>}
    </section>
  );
}

export function SendPage() {
  return (
    <Shell menu head={<header className="pub-head"><h1 className="sr-only">{SITE.station}</h1></header>}>
      <SendLetter />
    </Shell>
  );
}

/** Opens the HR portal. Before the shift it also moves the game phase; during the shift the phase stays. */
export function useOpenStaff() {
  const phase = useGame((g) => g.phase);
  const goTo = useGame((g) => g.goTo);
  const setPage = useDesktop((d) => d.setPage);
  return () => {
    if (phase === 'public') goTo('hr');
    setPage('hr');
  };
}

export function HomePage() {
  const openStaff = useOpenStaff();
  return (
    <Shell
      menu
      head={<header className="pub-head"><h1 className="sr-only">{SITE.station}</h1><p className="pub-lead">{SITE.tagline}</p></header>}
      foot={<footer><button type="button" className="pub-link" onClick={openStaff}>{SITE.staffLinkLabel}</button></footer>}
    >
      <section aria-labelledby="sched-h">
        <h2 id="sched-h">{SITE.scheduleTitle}</h2>
        <table className="pub-sched">
          <tbody>
            {SITE.schedule.map((r, i) => (
              <tr key={i}><th scope="row">{r.time}</th><td>{r.show}{r.note ? ` (${r.note})` : ''}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section aria-labelledby="about-h">
        <h2 id="about-h">{SITE.aboutTitle}</h2>
        {SITE.about.map((p, i) => <p key={i}>{p}</p>)}
      </section>
    </Shell>
  );
}

function CommuteMap() {
  return (
    <svg className="pub-map" viewBox="0 0 220 140" role="img" aria-label={SITE.mapLabel}>
      <line x1="10" y1="100" x2="210" y2="100" stroke="var(--color-border)" strokeWidth="8" />
      <line x1="150" y1="10" x2="150" y2="130" stroke="var(--color-border)" strokeWidth="8" />
      <line x1="20" y1="30" x2="150" y2="100" stroke="var(--color-text-muted)" strokeWidth="2" strokeDasharray="4 3" />
      <circle cx="150" cy="100" r="6" fill="var(--color-accent-onair)" />
      <rect x="16" y="24" width="12" height="12" fill="var(--color-text)" />
      <text x="34" y="34" fontSize="10" fill="var(--color-text)">{SITE.station}</text>
      <text x="14" y="120" fontSize="10" fill="var(--color-text)">{SITE.mapStreet}</text>
    </svg>
  );
}

function HrRow({ id, label, value, editable, confirmed, onConfirm, onEdit }: {
  id: string; label: string; value: string; editable: boolean; confirmed: boolean;
  onConfirm: (value: string) => boolean; onEdit: () => void;
}) {
  const [draft, setDraft] = useState(value);
  const [bad, setBad] = useState(false);
  const inputId = `hr-${id}`;
  return (
    <div className="pub-card" data-confirmed={confirmed ? 'true' : undefined}>
      <div className="pub-row">
        <div>
          {editable ? (
            <>
              <label htmlFor={inputId}>{label}</label>
              <input
                id={inputId}
                type="text"
                value={draft}
                aria-invalid={bad}
                aria-describedby={bad ? `${inputId}-err` : undefined}
                onChange={(e) => { setDraft(e.target.value); setBad(false); onEdit(); }}
              />
            </>
          ) : (
            <>
              <span id={`${inputId}-l`} style={{ display: 'block', fontSize: 'var(--font-size-2)', color: 'var(--color-text-muted)' }}>{label}</span>
              <p className="val" aria-labelledby={`${inputId}-l`}>{value}</p>
            </>
          )}
        </div>
        <button
          type="button"
          className={confirmed ? 'pub-btn quiet' : 'pub-btn'}
          aria-pressed={confirmed}
          onClick={() => {
            if (editable && !valid(draft)) { setBad(true); return; }
            onConfirm(editable ? clean(draft) : value);
          }}
        >
          {confirmed && <span className="pub-check" aria-hidden="true">{SITE.hrConfirmedMark}</span>}
          {confirmed ? SITE.hrConfirmedLabel : SITE.hrConfirmLabel}
          <span className="sr-only">: {label}</span>
        </button>
      </div>
      {id === 'address' && <CommuteMap />}
      {bad && <p id={`${inputId}-err`} className="pub-err" role="alert">{SITE.hrInvalid}</p>}
    </div>
  );
}

export type HrValues = Record<string, string>;

/** `values` is held by the Browser, so leaving for the Team page and coming back keeps what was confirmed. */
export function HrPage({ values, setValues }: { values: HrValues; setValues: React.Dispatch<React.SetStateAction<HrValues>> }) {
  const phase = useGame((g) => g.phase);
  const goTo = useGame((g) => g.goTo);
  const setPersona = useGame((g) => g.setPersona);
  const setPage = useDesktop((d) => d.setPage);
  const confirmedAll = PERSONA_FIELDS.every((f) => f.id in values);
  const unconfirm = (id: string) => setValues((v) => { const { [id]: _, ...rest } = v; return rest; });
  const beforeShift = phase !== 'desk';
  return (
    <Shell menu={!beforeShift} head={<header className="pub-head"><h1>{SITE.hrTitle}</h1></header>}>
      {SITE.hrIntro && <p>{SITE.hrIntro}</p>}
      {PERSONA_FIELDS.map((f) => (
        <HrRow
          key={f.id}
          {...f}
          confirmed={f.id in values}
          onConfirm={(v) => { setValues((s) => ({ ...s, [f.id]: v })); return true; }}
          onEdit={() => unconfirm(f.id)}
        />
      ))}
      <div className="pub-actions">
        {beforeShift && (
          <button
            type="button"
            className="pub-btn"
            disabled={!confirmedAll}
            onClick={() => {
              setPersona({ name: values.name, cat: values.cat });
              goTo('signin');
              setPage('signin');
            }}
          >
            {SITE.hrContinueLabel}
          </button>
        )}
        {confirmedAll && <button type="button" className="pub-btn quiet" onClick={() => setPage('team')}>{SITE.teamLinkLabel}</button>}
      </div>
    </Shell>
  );
}

export function SignInPage() {
  const signIn = useGame((g) => g.signIn);
  const desk = PERSONA_FIELDS.find((f) => f.id === 'desk')?.value ?? '';
  return (
    <Shell head={<header className="pub-head"><h1>{SITE.signInTitle}</h1></header>}>
      {SITE.signInHelp && <p>{SITE.signInHelp}</p>}
      <form
        onSubmit={(e) => { e.preventDefault(); signIn(); }}
        style={{ display: 'grid', gap: 'var(--space-3)', maxWidth: '20rem' }}
      >
        <div>
          <label htmlFor="desk-code">{SITE.signInCodeLabel}</label>
          <input id="desk-code" type="text" value={desk} readOnly />
        </div>
        <button type="submit" className="pub-btn">{SITE.signInButton}</button>
      </form>
    </Shell>
  );
}
