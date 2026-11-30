// When letters arrive. One rule: a letter enters the inbox when the shift clock reaches its sent time
// (letters sent before the act starts are already there). Pure; shared by the store and the fairness test.
import { ACTS } from '../data/timings';

/** 'HH:MM' -> minutes after 01:00 (the clock's unit). 00:10 -> -50. */
export function sentMin(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0) - 60;
}

/** Sort ids by sent time, earliest first (stable). */
export function bySentTime<T extends { sentAt: string }>(xs: readonly T[]): T[] {
  return [...xs].sort((a, b) => sentMin(a.sentAt) - sentMin(b.sentAt));
}

/** Real ms after the start of an on-air act when a letter arrives (0 if sent before the act). */
export function arrivalMs(sentAt: string, act: 2 | 3): number {
  const a = ACTS[act];
  const ratePerMs = (a.endMin - a.startMin) / a.realMs;
  return Math.max(0, (sentMin(sentAt) - a.startMin) / ratePerMs);
}

/** Bar ends in an act, in real ms after the act starts (the moments the slot is read). */
export function barEnds(act: 2 | 3): number[] {
  const a = ACTS[act];
  const out: number[] = [];
  for (let t = a.barMs; t <= a.realMs; t += a.barMs) out.push(t);
  return out;
}
