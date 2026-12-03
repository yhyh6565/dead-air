import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CHAT, type ChatLine } from '../data/chat';
import { NOTE_BY_ID } from '../data/notes';
import { ROOMS, type NoteId, type RoomId } from '../state/desktopTypes';
import { useDesktop } from '../state/desktop';
import { CONTAMINATION, type Colleague } from '../data/contamination';
import { fill } from '../data/fill';
import { useGame } from '../state/store';
import { echoText, feedKey, fileKeys, roomOf } from '../state/chatFeed';
import { LABELS } from './labels';
import { useReducedMotion } from '../effects/useReducedMotion';
import { unreadIn, useRoomCounts } from './chat/useRoomCounts';

/** One row on screen: a scripted line, a v6 burst line, one of Theo's echo lines or a file card. */
interface Entry { key: string; from: string; text: string; room: RoomId; asksName?: boolean; deactivated?: boolean; file?: NoteId; time: string }

const DOWNLOAD_MS = 900;

/** The shift starts at 01:00; `min` is minutes after that. */
const shiftTime = (min: number) => {
  const t = 60 + Math.max(0, Math.floor(min));
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
};

const ROOM_NAME: Record<RoomId, string> = { 'night-desk': LABELS.roomNightDesk, R: 'R.', K: 'K.', Vic: 'Vic', Dana: 'Dana', Theo: 'Theo' };
const AVATAR: Record<RoomId, string> = { 'night-desk': '#', R: 'R', K: 'K', Vic: 'V', Dana: 'D', Theo: 'T' };

function Avatar({ ch, off }: { ch: string; off?: boolean }) {
  return <span className="desk-avatar" data-off={off ? 'true' : undefined} aria-hidden="true">{ch}</span>;
}

/** A file from a deactivated user, as an attachment bubble: downloads once (0.9 s, instant under reduced motion), then opens in Notes. */
function FileCard({ l }: { l: Entry }) {
  const id = l.file!;
  const reduced = useReducedMotion();
  const seen = useDesktop((d) => !!d.notes[id]?.seen);
  const gone = useDesktop((d) => id === 'nd06' && d.handoff.gone);
  const openNote = useDesktop((d) => d.openNote);
  const [loading, setLoading] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  const name = NOTE_BY_ID[id].file;
  const press = () => {
    if (loading) return;
    if (seen || reduced) { openNote(id); return; }
    setLoading(true);
    timer.current = window.setTimeout(() => { setLoading(false); openNote(id); }, DOWNLOAD_MS);
  };
  return (
    <li className="desk-msg desk-msg--first" data-deactivated="true">
      <div className="desk-bubble desk-bubble--file">
        {gone ? (
          <div className="desk-file desk-file--gone">{LABELS.notesDeleted}</div>
        ) : (
          <button type="button" className="desk-file" data-testid={`file-${id}`} data-loading={loading ? 'true' : undefined} onClick={press} aria-label={name}>
            <span className="desk-file__icon" aria-hidden="true" />
            <span className="desk-file__text">
              <span className="desk-file__name">{name}</span>
              <span className="desk-file__meta">{loading ? LABELS.downloading : seen ? LABELS.openFile : LABELS.notesSize}</span>
            </span>
            {loading && <span className="desk-file__bar" aria-hidden="true" />}
          </button>
        )}
        <time className="desk-bubble__time">{l.time}</time>
      </div>
    </li>
  );
}

export function Chat() {
  const key = useGame(feedKey);
  const gone = useGame((g) => g.gone);
  const persona = useGame((g) => g.persona);
  const deskCode = useGame((g) => g.deskCode);
  const answerChat = useGame((g) => g.answerChat);
  const delivered = useDesktop((d) => d.notes);
  const chatRoom = useDesktop((d) => d.chatRoom);
  const chatRead = useDesktop((d) => d.chatRead);
  const setChatRoom = useDesktop((d) => d.setChatRoom);
  const markChatRead = useDesktop((d) => d.markChatRead);
  const counts = useRoomCounts();
  const replies = useGame((g) => g.chatReplies);
  const recordReply = useGame((g) => g.recordReply);
  const [draft, setDraft] = useState('');

  // Lines keep the order they arrived in, so a burst sits between the lines before and after it.
  const order = useRef<string[]>([]);
  // The shift minute each line first showed, for lines that have no clock of their own.
  const arrived = useRef<Record<string, number>>({});
  const keys = [...(key ? key.split('|') : []), ...fileKeys(delivered)];
  const present = new Set(keys);
  order.current = [...order.current.filter((k) => present.has(k)), ...keys.filter((k) => !order.current.includes(k))];

  const text = (t: string) => fill(t, persona).replaceAll('{desk}', `ND-0${deskCode}`);
  const entry = (k: string): Entry | undefined => {
    const clock = useGame.getState().clock;
    arrived.current[k] ??= clock;
    const room = roomOf(k);
    const m = /^B-(Dana|Theo)-(\d+)$/.exec(k);
    if (m) {
      const who = m[1] as Colleague;
      return { key: k, from: who, text: CONTAMINATION[who].burst[Number(m[2])]!, room, deactivated: !!gone[who], time: shiftTime(arrived.current[k]) };
    }
    if (k.startsWith('E-Theo-')) return { key: k, from: 'Theo', text: echoText(Number(k.slice(7))), room, deactivated: !!gone.Theo, time: shiftTime(arrived.current[k]) };
    const l: ChatLine | undefined = CHAT.find((x) => x.id === k);
    if (!l) return undefined;
    const off = (l.from === 'Dana' || l.from === 'Theo') && !!gone[l.from];
    const swap = l.from === 'Dana' || l.from === 'Theo' ? CONTAMINATION[l.from].replaces : undefined;
    return { key: k, from: l.from, text: off && swap?.lineId === k ? swap.text : l.text, room, asksName: l.asksName, deactivated: off || l.deactivated, file: l.file, time: l.time ?? shiftTime(l.at ?? arrived.current[k]) };
  };
  // A file card shows once its note has been delivered.
  const entries = order.current.map(entry).filter((e): e is Entry => e !== undefined && (!e.file || !!delivered[e.file]));
  const visible = ROOMS.filter((r) => r === 'night-desk' || counts[r] > 0);
  const room: RoomId = visible.includes(chatRoom) ? chatRoom : 'night-desk';
  const inRoom = (r: RoomId) => entries.filter((e) => e.room === r);
  const lines = inRoom(room);
  const asking = room === 'Vic' ? lines.find((e) => e.asksName && replies[e.key] === undefined) : undefined;
  const roomOff = (r: RoomId) => r === 'R' || r === 'K' || ((r === 'Dana' || r === 'Theo') && !!gone[r]);

  // Opening a room, or a line arriving in the open room, marks it read.
  useEffect(() => { markChatRead(room, counts[room]); }, [room, counts[room]]); // eslint-disable-line react-hooks/exhaustive-deps

  const scrollRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [unseen, setUnseen] = useState(false);
  const toEnd = () => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
    pinned.current = true;
    setUnseen(false);
  };
  useLayoutEffect(() => { toEnd(); }, [room]);
  // New line (or reply): stay on the newest unless the reader scrolled up.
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
    recordReply(asking.key, t);
    setDraft('');
  };

  const items = lines.flatMap((l, i) => {
    if (l.file) return [<FileCard key={l.key} l={l} />];
    const first = lines[i - 1]?.from !== l.from || !!lines[i - 1]?.file;
    const named = first && room === 'night-desk'; // sender names only where several people talk
    const out = [
      <li key={l.key} className={`desk-msg ${first ? 'desk-msg--first' : 'desk-msg--cont'}`} data-from={l.from} data-deactivated={l.deactivated ? 'true' : undefined}>
        <div className="desk-bubble">
          {named && <span className="desk-chat__from">{l.from}{l.deactivated && <span className="desk-muted"> {LABELS.deactivated}</span>}</span>}
          <span className="desk-bubble__text">{text(l.text)}</span>
          <time className="desk-bubble__time">{l.time}</time>
        </div>
      </li>,
    ];
    if (replies[l.key] !== undefined) {
      out.push(
        <li key={`${l.key}-you`} className="desk-msg desk-msg--you desk-msg--first">
          <div className="desk-bubble">
            <span className="sr-only">{LABELS.you}</span>
            <span className="desk-bubble__text">{replies[l.key]}</span>
            <time className="desk-bubble__time">{shiftTime(useGame.getState().clock)}</time>
          </div>
        </li>,
      );
    }
    return out;
  });

  const last = (r: RoomId) => inRoom(r).at(-1);
  const preview = (r: RoomId) => { const e = last(r); return e ? (e.file ? NOTE_BY_ID[e.file].file : text(e.text)) : ''; };
  const roomTitle = (r: RoomId) => `${ROOM_NAME[r]}${roomOff(r) ? ` ${LABELS.deactivated}` : ''}`;
  const status = room === 'night-desk' ? LABELS.members : roomOff(room) ? LABELS.statusOff : LABELS.statusOn;

  return (
    <div className="desk-chat" data-room={room}>
      <h2 className="sr-only">{LABELS.chat}</h2>
      <nav className="desk-rooms" aria-label={LABELS.rooms}>
        <ul>
          {visible.map((r) => {
            const n = unreadIn(counts, chatRead, r);
            const e = last(r);
            return (
              <li key={r}>
                <button type="button" className="desk-room" data-off={roomOff(r) ? 'true' : undefined} aria-current={r === room ? 'true' : undefined} onClick={() => setChatRoom(r)}>
                  <Avatar ch={AVATAR[r]} off={roomOff(r)} />
                  <span className="desk-room__main">
                    <span className="desk-room__name">{roomTitle(r)}</span>
                    <span className="desk-room__preview">{preview(r)}</span>
                  </span>
                  <span className="desk-room__meta">
                    {e && <time className="desk-muted">{e.time}</time>}
                    {n > 0 && r !== room && <span className="desk-room__badge">{n}<span className="sr-only"> {LABELS.unread}</span></span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <section className="desk-pane" aria-label={roomTitle(room)}>
        <header className="desk-pane__head">
          <Avatar ch={AVATAR[room]} off={roomOff(room)} />
          <div>
            <h3 className="desk-pane__name">{roomTitle(room)}</h3>
            <p className="desk-pane__status">{status}</p>
          </div>
        </header>
        <div className="desk-chat__scroll" ref={scrollRef} tabIndex={0} role="region" aria-label={LABELS.chatLog}>
          <p className="desk-chip desk-chat__day">{LABELS.tonight}</p>
          <ul className="desk-chat__list" aria-live="polite" key={room}>{items}</ul>
        </div>
        {unseen && (
          <button type="button" className="desk-btn desk-chat__new" onClick={toEnd}>{LABELS.newMessages}</button>
        )}
        {asking ? (
          <form className="desk-composer" onSubmit={submit}>
            <input aria-label={LABELS.reply} value={draft} onChange={(e) => setDraft(e.target.value)} />
            <button type="submit" className="desk-btn desk-composer__send">{LABELS.send}</button>
          </form>
        ) : (
          <p className="desk-composer desk-composer--off">{LABELS.readOnly}</p>
        )}
      </section>
    </div>
  );
}
