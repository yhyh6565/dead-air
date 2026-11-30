import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CHAT, type ChatEvent, type ChatLine } from '../data/chat';
import { ACT1_LETTERS } from '../data/letters';
import { fill } from '../data/fill';
import { NOT_REAL } from '../data/lookup';
import { useGame, type GameStore } from '../state/store';
import { LABELS } from './labels';

const ACT1_IDS = new Set(ACT1_LETTERS.map((l) => l.id));

/** Events the desk can see in the store. firstReject: a rejected letter that is not an Act 1 letter, so it arrived on air. */
function happened(g: GameStore, e: ChatEvent): boolean {
  switch (e) {
    case 'signin': return g.phase === 'desk';
    case 'onair': return g.act >= 2;
    case 'act3': return g.act >= 3;
    case 'act4': return g.act === 4;
    case 'firstDeadAir': return g.log.deadAirCount >= 1;
    case 'firstWrongAired': return g.aired.some((id) => NOT_REAL.has(id));
    case 'firstReject': return g.act >= 2 && g.rejected.some((id) => !ACT1_IDS.has(id));
  }
}

const due = (g: GameStore, l: ChatLine) => (l.at !== undefined && l.at <= g.clock) || (l.on !== undefined && happened(g, l.on));

/** Ids of lines due now, in script order. A string so the selector only re-renders when a line appears. */
const dueKey = (g: GameStore) => CHAT.filter((l) => due(g, l)).map((l) => l.id).join('|');

export function Chat() {
  const key = useGame(dueKey);
  const persona = useGame((g) => g.persona);
  const deskCode = useGame((g) => g.deskCode);
  const answerChat = useGame((g) => g.answerChat);
  const [replies, setReplies] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState('');

  const ids = new Set(key ? key.split('|') : []);
  const lines = CHAT.filter((l) => ids.has(l.id));
  const text = (l: ChatLine) => fill(l.text, persona).replaceAll('{desk}', `ND-0${deskCode}`);
  const channel = lines.filter((l) => !l.dm);
  const direct = lines.filter((l) => l.dm);
  const asking = lines.find((l) => l.asksName && replies[l.id] === undefined);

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
  const count = lines.length + Object.keys(replies).length;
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
    setReplies((r) => ({ ...r, [asking.id]: t }));
    setDraft('');
  };

  const line = (l: ChatLine) => (
    <li key={l.id} className="desk-chat__line" data-deactivated={l.deactivated ? 'true' : undefined}>
      <span className="desk-chat__from">{l.from}</span>
      {l.deactivated && <span className="desk-muted"> {LABELS.deactivated}</span>} {text(l)}
      {replies[l.id] !== undefined && (
        <div className="desk-chat__line desk-chat__you">
          <span className="desk-chat__from">{LABELS.you}</span> {replies[l.id]}
        </div>
      )}
    </li>
  );

  return (
    <aside className="desk-chat" aria-label={LABELS.chat}>
      <h2 className="desk-h">{LABELS.chat}</h2>
      <div className="desk-chat__scroll" ref={scrollRef} tabIndex={0} role="region" aria-label={LABELS.chatLog}>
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
