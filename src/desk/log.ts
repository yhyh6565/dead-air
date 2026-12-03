// Broadcast-log helpers for the Desk: read length, back-timer text, and the rows of the played log.
import { getLetter } from '../data/lookup';
import { sentMin } from '../state/schedule';
import type { LetterId } from '../state/types';

export type ChipStatus = 'new' | 'next' | 'aired' | 'held';

/** m:ss */
export const mmss = (totalSeconds: number): string => {
  const t = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};

/** Read length shown in the log. shortcut: a flat 4 s per line plus 3 s; it is a look, not a rule. */
export const readLength = (lineCount: number): string => mmss(3 + 4 * lineCount);

/** Back-timer value: whole seconds left on the slot bar, rounded up so 0:00 shows only when it airs. */
export const backTimer = (barLeftMs: number): number => Math.max(0, Math.ceil(barLeftMs / 1000));

/** The back-timer goes red for the last five seconds. */
export const BACK_TIMER_HOT_S = 5;

export interface LogEntry { id: LetterId; status: ChipStatus }

/** Next (the slot), then what has aired or been held, newest sent time first. */
export function logEntries(
  slot: LetterId | null,
  aired: readonly LetterId[],
  rejected: readonly LetterId[],
  stamps: Record<LetterId, string>,
  max = 3,
): LogEntry[] {
  const at = (id: LetterId) => sentMin(stamps[id] ?? getLetter(id)?.sentAt ?? '00:00');
  const seen = new Set<LetterId>(slot ? [slot] : []);
  const past: LogEntry[] = [];
  for (const [ids, status] of [[aired, 'aired'], [rejected, 'held']] as const) {
    for (const id of ids) {
      if (seen.has(id) || !getLetter(id)) continue;
      seen.add(id);
      past.push({ id, status });
    }
  }
  past.sort((a, b) => at(b.id) - at(a.id));
  const next: LogEntry[] = slot && getLetter(slot) ? [{ id: slot, status: 'next' }] : [];
  return [...next, ...past.slice(0, max)];
}
