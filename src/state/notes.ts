// Which predecessor notes are due (pure). The bridge calls this; it never delivers nd06 (the bridge does at sign-in).
import { NOTES, type NoteTrigger } from '../data/notes';
import type { NoteId } from './desktopTypes';
import type { Phase } from './types';

export interface NoteSignals {
  phase: Phase;
  /** Minutes after 01:00. */
  clock: number;
  exposure: number;
  deskCode: number;
  deadAir: number;
  loud: number;
  echo: number;
  flood: number;
  wrongAired: number;
  scrollUp: number;
}

export function triggerMet(t: NoteTrigger, s: NoteSignals): boolean {
  switch (t.kind) {
    case 'signin': return false; // delivered by the bridge, never by notesDue
    case 'clock': return s.clock >= t.min;
    case 'count': return s[t.signal] >= t.atLeast;
    case 'exposure': return s.exposure >= t.atLeast;
    case 'deskCode': return s.deskCode >= t.atLeast;
  }
}

/** Ids that become due now: phase is 'desk', not already unlocked, some trigger met. In NOTES order. */
export function notesDue(s: NoteSignals, unlocked: ReadonlySet<NoteId>): NoteId[] {
  if (s.phase !== 'desk') return [];
  return NOTES.filter((n) => n.id !== 'nd06' && !unlocked.has(n.id) && n.triggers.some((t) => triggerMet(t, s))).map((n) => n.id);
}
