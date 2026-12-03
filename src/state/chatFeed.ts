// Which chat lines are on screen: scripted lines (src/data/chat.ts), v6 burst lines and Theo's echo lines.
import { CHAT, type ChatEvent, type ChatLine } from '../data/chat';
import { CONTAMINATION, ECHO_LINES } from '../data/contamination';
import { ACT1_LETTERS } from '../data/letters';
import { NOT_REAL } from '../data/lookup';
import { burstShown } from './rules';
import type { GameStore } from './store';
import { ROOMS, type NoteId, type RoomId } from './desktopTypes';

const ACT1_IDS = new Set(ACT1_LETTERS.map((l) => l.id));

type Src = Pick<GameStore, 'phase' | 'act' | 'clock' | 'log' | 'aired' | 'rejected'> & { wrongAiredAt?: number | null };

/** Events the desk can see in the store. firstReject: a rejected letter that is not an Act 1 letter, so it arrived on air. */
function happened(g: Src, e: ChatEvent, delayMin = 0): boolean {
  switch (e) {
    case 'signin': return g.phase === 'desk';
    case 'onair': return g.act >= 2;
    case 'act3': return g.act >= 3;
    case 'act4': return g.act === 4;
    case 'firstDeadAir': return g.log.deadAirCount >= 1;
    case 'firstWrongAired': return g.aired.some((id) => NOT_REAL.has(id)) && g.clock >= (g.wrongAiredAt ?? -Infinity) + delayMin;
    case 'firstReject': return g.act >= 2 && g.rejected.some((id) => !ACT1_IDS.has(id));
  }
}

export const due = (g: Src, l: ChatLine) => (l.at !== undefined && l.at <= g.clock) || (l.on !== undefined && happened(g, l.on, l.delayMin));

/** Scripted lines due now (file cards are not here: they show once their note is delivered, from useDesktop). A deactivated colleague keeps only the lines they had said before they went. */
export function visibleScripted(g: Src & Pick<GameStore, 'gone'>): ChatLine[] {
  return CHAT.filter((l) => {
    if (l.file || !due(g, l)) return false;
    const seen = l.from === 'Dana' || l.from === 'Theo' ? g.gone[l.from] : undefined;
    return seen === undefined || seen.includes(l.id);
  });
}

/** Ids of Dana's and Theo's lines on screen now (frozen into `gone` when they are deactivated). */
export const colleagueIds = (g: Src & Pick<GameStore, 'gone'>): string[] =>
  visibleScripted(g).filter((l) => l.from === 'Dana' || l.from === 'Theo').map((l) => l.id);

export const burstKey = (who: string, i: number) => `B-${who}-${i}`;
export const echoKey = (i: number) => `E-Theo-${i}`;

/** Every key on screen. A string so selectors re-render only when a line appears. */
export function feedKey(g: Src & Pick<GameStore, 'gone' | 'contam' | 'echoLines'>): string {
  const keys = visibleScripted(g).map((l) => l.id);
  for (const c of g.contam) {
    const n = burstShown(c.elapsed, CONTAMINATION[c.who].burst.length);
    for (let i = 0; i < n; i++) keys.push(burstKey(c.who, i));
  }
  for (let i = 0; i < g.echoLines; i++) keys.push(echoKey(i));
  return keys.join('|');
}

export const echoText = (i: number) => ECHO_LINES[Math.min(i, ECHO_LINES.length - 1)]!;

/** Which room a feed key belongs to. Bursts go to their sender's room, R.'s and K.'s files to theirs, Vic's name question and any DM to Vic; the rest is the channel. */
export function roomOf(key: string): RoomId {
  const b = /^B-(Dana|Theo)-/.exec(key);
  if (b) return b[1] as RoomId;
  const l = CHAT.find((x) => x.id === key);
  if (l?.file) return l.file === 'nd05' ? 'K' : 'R';
  return l && (l.dm || l.asksName) ? 'Vic' : 'night-desk';
}

/** Keys of the file cards whose notes have been delivered (they are not in feedKey). */
export const fileKeys = (delivered: Partial<Record<NoteId, unknown>>): string[] => CHAT.filter((l) => l.file && delivered[l.file]).map((l) => l.id);

/** Line count per room for the feed (without files), in ROOMS order, as one string so selectors re-render only when a count changes. */
export function roomCountKey(g: Parameters<typeof feedKey>[0]): string {
  const n: Record<RoomId, number> = { 'night-desk': 0, R: 0, K: 0, Vic: 0, Dana: 0, Theo: 0 };
  const k = feedKey(g);
  if (k) for (const x of k.split('|')) n[roomOf(x)]++;
  return ROOMS.map((r) => n[r]).join(',');
}
