// Ladder letters (L0-L5) and the one-off "Thank you for reading me." (X-thanks). Pure helpers; the store calls them.
// Bookkeeping: "already arrived this attempt" is recomputed from state (inbox, slot, aired, rejected), which the act
// checkpoint already restores on retry. Only the waiting queue (store.queued) needs its own act-start copy (store.queuedAtActStart).
import { ACTS } from '../data/timings';
import type { LetterId, State } from './types';

export const THANKS_ID = 'X-thanks';
/** L0 arrives this many real ms after ON AIR (start of Act 2). */
export const L0_DELAY_MS = 20_000;

export interface Extras {
  /** Ladder/thanks ids waiting to arrive, in order. */
  queued: LetterId[];
  stamps: Record<LetterId, string>;
}

/** Clock (minutes after 01:00) -> 'HH:MM' (floored). */
export function clockStamp(clock: number): string {
  const total = 60 + Math.floor(clock + 1e-9);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(Math.floor(total / 60) % 24)}:${p(total % 60)}`;
}

/** The letter has arrived (or been handled) in this attempt. */
export const isSeen = (s: Pick<State, 'inbox' | 'slot' | 'aired' | 'rejected'>, id: LetterId): boolean =>
  s.inbox.includes(id) || s.slot === id || s.aired.includes(id) || s.rejected.includes(id);

/** Clock at which L0 is due (about 20 s into Act 2). */
export function l0DueClock(): number {
  const a = ACTS[2];
  return a.startMin + (L0_DELAY_MS * (a.endMin - a.startMin)) / a.realMs;
}

const onAir = (s: State) => s.phase === 'desk' && s.ending === null && (s.act === 2 || s.act === 3);

/** Exposure rose from `from` to s.exposure: queue L<from+1>..L<min(4, exposure)> that have not arrived or queued. */
export function queueRise(s: State, from: number, queued: LetterId[]): LetterId[] {
  if (!(s.act === 2 || s.act === 3)) return queued;
  const out = [...queued];
  for (let n = from + 1; n <= Math.min(4, s.exposure); n++) {
    const id = `L${n}`;
    if (!isSeen(s, id) && !out.includes(id)) out.push(id);
  }
  return out;
}

/** First on-air reject: X-thanks goes to the front of the queue (once per attempt). */
export function queueThanks(s: State, queued: LetterId[]): LetterId[] {
  if (!onAir(s) || isSeen(s, THANKS_ID) || queued.includes(THANKS_ID)) return queued;
  return [THANKS_ID, ...queued];
}

/** Put the given ids in the inbox (in order, newest on top) and stamp them with the clock. */
export function release(s: State, ex: Extras, ids: LetterId[]): { s: State; ex: Extras } {
  let cur = s;
  const stamps = { ...ex.stamps };
  for (const id of ids) {
    if (isSeen(cur, id)) continue;
    cur = { ...cur, inbox: [id, ...cur.inbox] };
    stamps[id] = clockStamp(cur.clock);
  }
  return { s: cur, ex: { queued: ex.queued.filter((q) => !ids.includes(q)), stamps } };
}

/** L0 once it is due (any time in Acts 2-3 after 20 s). */
export function releaseL0(s: State, ex: Extras): { s: State; ex: Extras } {
  if (!onAir(s) || isSeen(s, 'L0') || s.clock < l0DueClock()) return { s, ex };
  return release(s, ex, ['L0']);
}

/** Drop stamps of letters that have not arrived in this attempt (after a retry). */
export const pruneStamps = (s: State, stamps: Record<LetterId, string>): Record<LetterId, string> =>
  Object.fromEntries(Object.entries(stamps).filter(([id]) => isSeen(s, id)));
