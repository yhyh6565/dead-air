import { useState, type FormEvent } from 'react';
import { OFFER } from '../data/offer';
import { useGame } from '../state/store';
import { SITE } from '../data/site';
import { PERSONA_FIELDS } from '../data/persona';
import { ARCHIVE } from '../data/endings';
import { Wordmark } from '../ui/Wordmark';
import './public.css';

const NAME_MAX = 20;
const clean = (v: string) => v.trim();
const valid = (v: string) => clean(v).length >= 1 && clean(v).length <= NAME_MAX;

function Shell({ head, foot, children }: { head: React.ReactNode; foot?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div data-surface="public">
      <div className="pub-wrap">
        <p className="pub-note" role="note">{SITE.narrowNote}</p>
        <div className="pub-brand">
          <Wordmark />
          <span className="pub-brand__meta">{SITE.brandMeta}</span>
        </div>
        {head}
        <main className="pub-main">{children}</main>
        {foot}
      </div>
    </div>
  );
}

function Archive() {
  return (
    <section aria-labelledby="archive-h">
      <h2 id="archive-h">{SITE.archiveTitle}</h2>
      {ARCHIVE.length === 0 ? (
        <p>{SITE.archiveEmpty}</p>
      ) : (
        ARCHIVE.map((t, i) => (
          <article key={i} className="pub-card pub-transcript">
            <h3>{t.title} <small>{t.date}</small></h3>
            {t.lines.map((l, j) => (
              <p key={j}><time>{l.at}</time><span>{l.text}</span></p>
            ))}
          </article>
        ))
      )}
    </section>
  );
}

function SendLetter() {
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

function Home() {
  const goTo = useGame((g) => g.goTo);
  return (
    <Shell
      head={<header className="pub-head"><h1 className="sr-only">{SITE.station}</h1><p className="pub-lead">{SITE.tagline}</p></header>}
      foot={<footer><button type="button" className="pub-link" onClick={() => goTo('hr')}>{SITE.staffLinkLabel}</button></footer>}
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
      <Archive />
      <SendLetter />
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

function HrPortal() {
  const goTo = useGame((g) => g.goTo);
  const setPersona = useGame((g) => g.setPersona);
  const [values, setValues] = useState<Record<string, string>>({});
  const confirmedAll = PERSONA_FIELDS.every((f) => f.id in values);
  const unconfirm = (id: string) => setValues((v) => { const { [id]: _, ...rest } = v; return rest; });
  return (
    <Shell head={<header className="pub-head"><h1>{SITE.hrTitle}</h1></header>}>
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
      <button
        type="button"
        className="pub-btn"
        disabled={!confirmedAll}
        onClick={() => {
          setPersona({ name: values.name, cat: values.cat });
          goTo('signin');
        }}
      >
        {SITE.hrContinueLabel}
      </button>
    </Shell>
  );
}

function SignIn() {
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

/** The offer email (first visit): who you are tonight and where to go. */
function OfferMail({ onSite }: { onSite: () => void }) {
  const goTo = useGame((g) => g.goTo);
  const desk = PERSONA_FIELDS.find((f) => f.id === 'desk')?.value ?? '';
  return (
    <div data-surface="public" className="mail">
      <div className="mail-app">
        <aside className="mail-side" aria-label={OFFER.mailbox}>
          <p className="mail-side__title">{OFFER.mailbox}</p>
          <p className="mail-side__box"><span>{OFFER.inboxLabel}</span><span className="mail-side__count">{OFFER.unread}</span></p>
          <div className="mail-side__item" aria-current="true">
            <span className="mail-side__from">{OFFER.from}</span>
            <span className="mail-side__subject">{OFFER.subject}</span>
            <span className="mail-side__preview">{OFFER.preview}</span>
          </div>
        </aside>
        <main className="mail-read">
          <h1 className="mail-read__subject">{OFFER.subject}</h1>
          <dl className="mail-read__meta">
            <div><dt>{OFFER.labels.from}</dt><dd>{OFFER.from} <span className="mail-read__addr">&lt;{OFFER.fromAddress}&gt;</span></dd></div>
            <div><dt>{OFFER.labels.to}</dt><dd>{OFFER.to}</dd></div>
            <div><dt>{OFFER.labels.sent}</dt><dd>{OFFER.sent}</dd></div>
          </dl>
          <div className="mail-read__body">
            {OFFER.body.map((p, i) => <p key={i}>{p.replace('{desk}', desk)}</p>)}
            <p className="mail-read__sig">{OFFER.signature.map((l, i) => <span key={i}>{l}</span>)}</p>
          </div>
          <div className="mail-read__actions">
            <button type="button" className="pub-btn" onClick={() => goTo('hr')}>{OFFER.openPortal}</button>
            <button type="button" className="pub-link" onClick={onSite}>{OFFER.visitSite}</button>
          </div>
        </main>
      </div>
    </div>
  );
}

/** `offer`: open on the offer email (the app's first screen). Tests render the site without it. */
export function PublicSite({ offer = false }: { offer?: boolean }) {
  const phase = useGame((g) => g.phase);
  const [mail, setMail] = useState(offer);
  if (phase === 'hr') return <HrPortal />;
  if (phase === 'signin') return <SignIn />;
  if (mail) return <OfferMail onSite={() => { setMail(false); window.scrollTo(0, 0); }} />;
  return <Home />;
}
