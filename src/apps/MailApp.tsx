// Mail: a plain webmail client. The offer email (first screen) and, later, one mail from M. (deactivated).
// During the shift "Open the staff portal" is plain text, not a link. Rail, list and reading view follow
// common webmail conventions; Compose, Reply, Forward and the search field do nothing.
import { useEffect, useState } from 'react';
import { OFFER, OFFER_RETURN } from '../data/offer';
import { readLastShift } from '../state/persist';
import { NOTE_BY_ID } from '../data/notes';
import { PERSONA_FIELDS } from '../data/persona';
import { fill } from '../data/fill';
import { RevealLine } from '../effects/RevealLine';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { Icon } from './mail/icons';
import './mail.css';

type MailId = 'offer' | 'nd01';
type Folder = 'inbox' | 'starred' | 'sent' | 'drafts' | 'trash';
const FOLDERS: Folder[] = ['inbox', 'starred', 'sent', 'drafts', 'trash'];

interface Row { id: MailId; from: string; subject: string; snippet: string; time: string; unread: boolean }

export function MailApp() {
  const phase = useGame((g) => g.phase);
  const persona = useGame((g) => g.persona);
  const goTo = useGame((g) => g.goTo);
  const record = useDesktop((d) => d.notes.nd01);
  const openWindow = useDesktop((d) => d.openWindow);
  const setPage = useDesktop((d) => d.setPage);
  // A shift ended here before: the offer reads a little differently. Read once per mount.
  const [last] = useState(() => readLastShift());
  const [sel, setSel] = useState<MailId>('offer');
  const [folder, setFolder] = useState<Folder>('inbox');
  const [stars, setStars] = useState<Record<MailId, boolean>>({ offer: false, nd01: false });
  const [checked, setChecked] = useState<Record<MailId, boolean>>({ offer: false, nd01: false });
  const desk = PERSONA_FIELDS.find((f) => f.id === 'desk')?.value ?? '';
  const shift = phase === 'desk';
  const m = NOTE_BY_ID.nd01;
  const offer = last
    ? { ...OFFER, subject: OFFER_RETURN.subject, preview: OFFER_RETURN.preview, time: OFFER_RETURN.time, sent: OFFER_RETURN.sent,
        body: OFFER_RETURN.body.map((p) => p.replace('{last}', OFFER_RETURN.last[last.ending])) }
    : OFFER;
  const showM = sel === 'nd01' && !!record;

  // Reading M.'s mail marks it seen. shortcut: setState on the store, there is no markSeen action in the contract.
  useEffect(() => {
    if (!showM) return;
    useDesktop.setState((d) => {
      const rec = d.notes.nd01;
      return rec && !rec.seen ? { notes: { ...d.notes, nd01: { ...rec, seen: true } } } : d;
    });
  }, [showM]);

  const mFrom = `${m.author.name} (${OFFER.deactivated})`;
  const rows: Row[] = [
    ...(record ? [{ id: 'nd01' as const, from: mFrom, subject: m.subject ?? '', snippet: m.lines[0]?.text ?? '', time: m.changed, unread: !record.seen }] : []),
    { id: 'offer', from: OFFER.from, subject: offer.subject, snippet: offer.preview, time: offer.time, unread: !shift },
  ];
  const unread = rows.filter((r) => r.unread).length;
  const shown = folder === 'inbox' ? rows : folder === 'starred' ? rows.filter((r) => stars[r.id]) : [];
  const openPortal = () => { goTo('hr'); setPage('hr'); openWindow('browser'); };
  const visitSite = () => { setPage('home'); openWindow('browser'); };
  const initial = (persona.name || 'J').trim().charAt(0).toUpperCase();

  return (
    <div className="mail">
      <div className="mail__grid">
      <header className="mail__top">
        <span className="mail__brand">{OFFER.mailbox}</span>
        <label className="mail__search">
          <Icon name="search" />
          <input type="search" placeholder={OFFER.search} aria-label={OFFER.search} onChange={() => undefined} />
        </label>
        <span className="mail__account" role="img" aria-label={OFFER.account}>{initial}</span>
      </header>
      <nav className="mail__rail" aria-label={OFFER.mailbox}>
        <button type="button" className="mail__compose" aria-disabled="true"><Icon name="compose" /><span>{OFFER.compose}</span></button>
        {FOLDERS.map((f) => (
          <button key={f} type="button" className="mail__folder" aria-current={folder === f ? 'true' : undefined} onClick={() => setFolder(f)}>
            <Icon name={f === 'starred' ? 'star' : f} /><span className="mail__folder-name">{OFFER.folders[f]}</span>
            {f === 'inbox' && unread > 0 && <span className="mail__count" aria-label={unread === 1 ? OFFER.unread : `${unread} unread`}>{unread}</span>}
          </button>
        ))}
      </nav>
      <section className="mail__list" aria-label={OFFER.folders[folder]}>
        {shown.length === 0 ? <p className="mail__empty">{OFFER.empty}</p> : (
          <ul>
            {shown.map((r) => (
              <li key={r.id} className="mail__row" data-unread={r.unread ? 'true' : undefined} data-selected={sel === r.id ? 'true' : undefined}>
                <input type="checkbox" aria-label={r.from} checked={checked[r.id]} onChange={(e) => setChecked({ ...checked, [r.id]: e.target.checked })} />
                <button type="button" className="mail__star" aria-pressed={stars[r.id]} aria-label={OFFER.star} onClick={() => setStars({ ...stars, [r.id]: !stars[r.id] })}><Icon name="star" filled={stars[r.id]} /></button>
                <button type="button" className="mail__open" aria-current={sel === r.id ? 'true' : undefined} onClick={() => setSel(r.id)}>
                  <span className="mail__from">{r.from}</span>
                  <span className="mail__line"><span className="mail__subject">{r.subject}</span><span className="mail__snippet"> - {r.snippet}</span></span>
                  <time className="mail__time">{r.time}</time>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
      <article className="mail__read" tabIndex={0} aria-label={showM ? m.subject : offer.subject}>
        <h1 className="mail__heading">{showM ? m.subject : offer.subject}</h1>
        <div className="mail__head">
          <span className="mail__avatar" aria-hidden="true">{(showM ? m.author.name : OFFER.from).charAt(0)}</span>
          <div className="mail__who">
            <p><strong>{showM ? mFrom : OFFER.from}</strong>{!showM && <span className="mail__addr"> &lt;{OFFER.fromAddress}&gt;</span>}</p>
            <p className="mail__to">{OFFER.toMe}{showM && <span> ({m.forCode})</span>}</p>
          </div>
          <time className="mail__sent">{showM ? m.changed : offer.sent}</time>
        </div>
        {showM ? (
          <div className="mail__body">
            {m.lines.map((l) => (
              <p key={l.id}>{l.hidden ? <RevealLine id={l.id} surface={fill(l.text, persona)} hidden={fill(l.hidden, persona)} /> : fill(l.text, persona)}</p>
            ))}
          </div>
        ) : (
          <>
            <div className="mail__body">
              {offer.body.map((p, i) => <p key={i}>{p.replace('{desk}', desk)}</p>)}
              <p className="mail__sig">{OFFER.signature.map((l, i) => <span key={i}>{l}</span>)}</p>
            </div>
          </>
        )}
        <div className="mail__foot">
          {!showM && (
            <div className="mail__actions">
              {shift ? <span className="mail__plain">{OFFER.openPortal}</span> : <button type="button" className="pub-btn" onClick={openPortal}>{OFFER.openPortal}</button>}
              <button type="button" className="pub-link" onClick={visitSite}>{OFFER.visitSite}</button>
            </div>
          )}
          <div className="mail__reply">
            <button type="button" aria-disabled="true">{OFFER.reply}</button>
            <button type="button" aria-disabled="true">{OFFER.forward}</button>
          </div>
        </div>
      </article>
      </div>
    </div>
  );
}
