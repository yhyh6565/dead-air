// Mail: the offer email (first screen), and later one mail from M. (deactivated).
// During the shift "Open the staff portal" is plain text, not a link.
import { useEffect, useState } from 'react';
import { OFFER } from '../data/offer';
import { NOTE_BY_ID } from '../data/notes';
import { PERSONA_FIELDS } from '../data/persona';
import { fill } from '../data/fill';
import { RevealLine } from '../effects/RevealLine';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import './apps.css';

type Mail = 'offer' | 'nd01';

export function MailApp() {
  const phase = useGame((g) => g.phase);
  const persona = useGame((g) => g.persona);
  const goTo = useGame((g) => g.goTo);
  const record = useDesktop((d) => d.notes.nd01);
  const openWindow = useDesktop((d) => d.openWindow);
  const setPage = useDesktop((d) => d.setPage);
  const [sel, setSel] = useState<Mail>('offer');
  const desk = PERSONA_FIELDS.find((f) => f.id === 'desk')?.value ?? '';
  const shift = phase === 'desk';
  const m = NOTE_BY_ID.nd01;
  const showM = sel === 'nd01' && !!record;

  // Reading M.'s mail marks it seen. shortcut: setState on the store, there is no markSeen action in the contract.
  useEffect(() => {
    if (!showM) return;
    useDesktop.setState((d) => {
      const rec = d.notes.nd01;
      return rec && !rec.seen ? { notes: { ...d.notes, nd01: { ...rec, seen: true } } } : d;
    });
  }, [showM]);

  const unread = (shift ? 0 : 1) + (record && !record.seen ? 1 : 0);
  const openPortal = () => { goTo('hr'); setPage('hr'); openWindow('browser'); };
  const visitSite = () => { setPage('home'); openWindow('browser'); };

  return (
    <div className="mailapp">
      <aside className="mailapp__side" aria-label={OFFER.mailbox}>
        <p className="mailapp__title">{OFFER.mailbox}</p>
        <p className="mailapp__box"><span>{OFFER.inboxLabel}</span>{unread > 0 && <span className="mailapp__count">{unread === 1 ? OFFER.unread : `${unread} unread`}</span>}</p>
        {record && (
          <button type="button" className="mailapp__item" aria-current={showM ? 'true' : undefined} data-unread={record.seen ? undefined : 'true'} onClick={() => setSel('nd01')}>
            <span className="mailapp__from">{m.author.name} (deactivated)</span>
            <span className="mailapp__subject">{m.subject}</span>
          </button>
        )}
        <button type="button" className="mailapp__item" aria-current={showM ? undefined : 'true'} onClick={() => setSel('offer')}>
          <span className="mailapp__from">{OFFER.from}</span>
          <span className="mailapp__subject">{OFFER.subject}</span>
          <span className="mailapp__preview">{OFFER.preview}</span>
        </button>
      </aside>
      {showM ? (
        <article className="mailapp__read" tabIndex={0} aria-label={m.subject}>
          <h1 className="mailapp__heading">{m.subject}</h1>
          <dl className="mailapp__meta">
            <div><dt>{OFFER.labels.from}</dt><dd>{m.author.name} (deactivated)</dd></div>
            <div><dt>{OFFER.labels.to}</dt><dd>{m.forCode}</dd></div>
            <div><dt>{OFFER.labels.sent}</dt><dd>{m.changed}</dd></div>
          </dl>
          <div className="mailapp__body">
            {m.lines.map((l) => (
              <p key={l.id}>{l.hidden ? <RevealLine id={l.id} surface={fill(l.text, persona)} hidden={fill(l.hidden, persona)} /> : fill(l.text, persona)}</p>
            ))}
          </div>
        </article>
      ) : (
        <article className="mailapp__read" tabIndex={0} aria-label={OFFER.subject}>
          <h1 className="mailapp__heading">{OFFER.subject}</h1>
          <dl className="mailapp__meta">
            <div><dt>{OFFER.labels.from}</dt><dd>{OFFER.from} <span className="mailapp__addr">&lt;{OFFER.fromAddress}&gt;</span></dd></div>
            <div><dt>{OFFER.labels.to}</dt><dd>{OFFER.to}</dd></div>
            <div><dt>{OFFER.labels.sent}</dt><dd>{OFFER.sent}</dd></div>
          </dl>
          <div className="mailapp__body">
            {OFFER.body.map((p, i) => <p key={i}>{p.replace('{desk}', desk)}</p>)}
            <p className="mailapp__sig">{OFFER.signature.map((l, i) => <span key={i}>{l}</span>)}</p>
          </div>
          <div className="mailapp__actions">
            {shift ? <span className="mailapp__plain">{OFFER.openPortal}</span> : <button type="button" className="pub-btn" onClick={openPortal}>{OFFER.openPortal}</button>}
            <button type="button" className="pub-link" onClick={visitSite}>{OFFER.visitSite}</button>
          </div>
        </article>
      )}
    </div>
  );
}
