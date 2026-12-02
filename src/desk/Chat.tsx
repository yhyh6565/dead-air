import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CHAT, type ChatLine } from '../data/chat';
import { CONTAMINATION, type Colleague } from '../data/contamination';
import { fill } from '../data/fill';
import { useGame } from '../state/store';
import { echoText, feedKey } from '../state/chatFeed';
import { LABELS } from './labels';
import { useReducedMotion } from '../effects/useReducedMotion';

/** One row on screen: a scripted line, a v6 burst line or one of Theo's echo lines. */
interface Entry { key: string; from: string; text: string; dm?: boolean; asksName?: boolean; deactivated?: boolean }

const DOWNLOAD_MS = 900;

/** R.'s last message: a file that downloads once, then opens in Notes. Deleted after the last close. */
function NotesFile({ gone, opened, onOpen }: { gone: boolean; opened: boolean; onOpen: (from: HTMLElement) => void }) {
  const reduced = useReducedMotion();
  const [loading, setLoading] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const click = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    if (opened || reduced) return onOpen(el);
    if (loading) return;
    setLoading(true);
    timer.current = window.setTimeout(() => { setLoading(false); onOpen(el); }, DOWNLOAD_MS);
  };
  return (
    <li className="desk-chat__line" data-deactivated="true">
      <span className="desk-chat__from">{LABELS.notesFrom}</span>
      <span className="desk-muted"> {LABELS.deactivated}</span> <time className="desk-muted">{LABELS.notesTime}</time>
      {gone ? (
        <div className="desk-file desk-file--gone">{LABELS.notesDeleted}</div>
      ) : (
        <button type="button" className="desk-file" data-loading={loading ? 'true' : undefined} onClick={click} aria-label={LABELS.handoff}>
          <span className="desk-file__icon" aria-hidden="true" />
          <span className="desk-file__text">
            <span className="desk-file__name">{LABELS.handoff}</span>
            <span className="desk-file__meta">{loading ? LABELS.downloading : opened ? LABELS.openFile : LABELS.notesSize}</span>
          </span>
          {loading && <span className="desk-file__bar" aria-hidden="true" />}
        </button>
      )}
    </li>
  );
}

export function Chat({ notes, onOpenNotes }: { notes?: { gone: boolean; opened: boolean }; onOpenNotes?: (from: HTMLElement) => void } = {}) {
  const key = useGame(feedKey);
  const gone = useGame((g) => g.gone);
  const persona = useGame((g) => g.persona);
  const deskCode = useGame((g) => g.deskCode);
  const answerChat = useGame((g) => g.answerChat);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState('');

  // Lines keep the order they arrived in, so a burst sits between the lines before and after it.
  const order = useRef<string[]>([]);
  const keys = key ? key.split('|') : [];
  const present = new Set(keys);
  order.current = [...order.current.filter((k) => present.has(k)), ...keys.filter((k) => !order.current.includes(k))];

  const text = (t: string) => fill(t, persona).replaceAll('{desk}', `ND-0${deskCode}`);
  const entry = (k: string): Entry | undefined => {
    const m = /^B-(Dana|Theo)-(\d+)$/.exec(k);
    if (m) {
      const who = m[1] as Colleague;
      return { key: k, from: who, text: CONTAMINATION[who].burst[Number(m[2])]!, deactivated: !!gone[who] };
    }
    if (k.startsWith('E-Theo-')) return { key: k, from: 'Theo', text: echoText(Number(k.slice(7))), deactivated: !!gone.Theo };
    const l: ChatLine | undefined = CHAT.find((x) => x.id === k);
    if (!l) return undefined;
    const off = (l.from === 'Dana' || l.from === 'Theo') && !!gone[l.from];
    const swap = l.from === 'Dana' || l.from === 'Theo' ? CONTAMINATION[l.from].replaces : undefined;
    return { key: k, from: l.from, text: off && swap?.lineId === k ? swap.text : l.text, dm: l.dm, asksName: l.asksName, deactivated: off || l.deactivated };
  };
  const entries = order.current.map(entry).filter((e): e is Entry => e !== undefined);
  const channel = entries.filter((e) => !e.dm);
  const direct = entries.filter((e) => e.dm);
  const asking = entries.find((e) => e.asksName && replies[e.key] === undefined);

  const scrollRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [unseen, setUnseen] = useState(false);
  const toEnd = () => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    pinned.current = true;
    setUnseen(false);
  };
  // New line (or reply): stay on the newest unless the player scrolled up to read.
  const count = entries.length + Object.keys(replies).length;
  useLayoutEffect(() => {
    if (pinned.current) toEnd();
    else if (count > 0) setUnseen(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count]);
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const onScroll = () => {
      pinned.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
      if (pinned.current) setUnseen(false);
    };
    el.addEventListener('scroll', onScroll);
    return () => el.removeEventListener('scroll', onScroll);
  }, []);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t || !asking) return;
    answerChat(t);
    setReplies((r) => ({ ...r, [asking.key]: t }));
    setDraft('');
  };

  const line = (l: Entry) => (
    <li key={l.key} className="desk-chat__line" data-deactivated={l.deactivated ? 'true' : undefined}>
      <span className="desk-chat__from">{l.from}</span>
      {l.deactivated && <span className="desk-muted"> {LABELS.deactivated}</span>} {text(l.text)}
      {replies[l.key] !== undefined && (
        <div className="desk-chat__line desk-chat__you">
          <span className="desk-chat__from">{LABELS.you}</span> {replies[l.key]}
        </div>
      )}
    </li>
  );

  return (
    <aside className="desk-chat" aria-label={LABELS.chat}>
      <h2 className="desk-h">{LABELS.chat}</h2>
      <div className="desk-chat__scroll" ref={scrollRef} tabIndex={0} role="region" aria-label={LABELS.chatLog}>
        {notes && onOpenNotes && (
          <ul className="desk-chat__list desk-chat__pinned"><NotesFile gone={notes.gone} opened={notes.opened} onOpen={onOpenNotes} /></ul>
        )}
        <ul className="desk-chat__list" aria-live="polite">{channel.map(line)}</ul>
        {direct.length > 0 && (
          <section aria-label={LABELS.direct}>
            <h3 className="desk-h">{LABELS.direct}</h3>
            <ul className="desk-chat__list" aria-live="polite">{direct.map(line)}</ul>
          </section>
        )}
      </div>
      {unseen && (
        <button type="button" className="desk-btn desk-chat__new" onClick={toEnd}>{LABELS.newMessages}</button>
      )}
      {asking && (
        <form className="desk-chat__form" onSubmit={submit}>
          <input aria-label={LABELS.reply} value={draft} onChange={(e) => setDraft(e.target.value)} />
          <button type="submit" className="desk-btn">{LABELS.send}</button>
        </form>
      )}
    </aside>
  );
}
