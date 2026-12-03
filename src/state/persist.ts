// Persona lives in memory and localStorage only (public-site R11).
import { DEFAULT_PERSONA } from '../data/persona';
import { useGame } from './store';
import type { Ending } from './types';

export const PERSONA_KEY = 'deadair.persona';
/** The one trace a finished shift leaves: which ending and which desk code. Overwritten by the next ending. */
export const LAST_SHIFT_KEY = 'deadair.last';
export interface LastShift { ending: Ending; desk: string }
const ENDINGS_SEEN: readonly Ending[] = ['missing', 'home', 'deadair'];

/**
 * The saved last shift, or null: first visit, unreadable storage, a bad value, or ?press=1 (judges always get the clean first screen).
 * Cleared only by ?forget=1 (initPersist) or by the person clearing site data. newShift and retry never touch it.
 */
export function readLastShift(storage: Storage = localStorage, search: string = typeof window === 'undefined' ? '' : window.location.search): LastShift | null {
  if (new URLSearchParams(search).get('press') === '1') return null;
  try {
    const p = JSON.parse(storage.getItem(LAST_SHIFT_KEY) ?? 'null') as Partial<LastShift> | null;
    if (p && ENDINGS_SEEN.includes(p.ending as Ending) && typeof p.desk === 'string' && /^ND-\d{2}$/.test(p.desk)) return { ending: p.ending as Ending, desk: p.desk };
  } catch {
    // unreadable storage or bad JSON: treat as a first visit
  }
  return null;
}

const isDefault = (p: { name: string; cat: string }) => p.name === DEFAULT_PERSONA.name && p.cat === DEFAULT_PERSONA.cat;

/** Load the saved persona, then save every later change. Returns the unsubscribe. */
export function initPersist(storage: Storage = localStorage, search: string = typeof window === 'undefined' ? '' : window.location.search): () => void {
  try {
    if (new URLSearchParams(search).get('forget') === '1') storage.removeItem(LAST_SHIFT_KEY);
  } catch {
    // blocked storage: nothing to forget
  }
  try {
    const raw = storage.getItem(PERSONA_KEY);
    if (raw) {
      const p = JSON.parse(raw) as unknown;
      if (p && typeof p === 'object') {
        const { name, cat } = p as Record<string, unknown>;
        if (typeof name === 'string' && typeof cat === 'string') useGame.getState().setPersona({ name, cat });
      }
    }
  } catch {
    // unreadable storage or bad JSON: keep the default persona
  }
  return useGame.subscribe((g, prev) => {
    if (g.phase === 'ending' && g.ending && (prev.phase !== 'ending' || prev.ending !== g.ending)) {
      try {
        storage.setItem(LAST_SHIFT_KEY, JSON.stringify({ ending: g.ending, desk: `ND-${String(g.deskCode).padStart(2, '0')}` }));
      } catch {
        // storage full or blocked: the next visit is a first visit
      }
    }
    const { name, cat } = g.persona;
    if (name === prev.persona.name && cat === prev.persona.cat) return;
    try {
      // newShift resets the persona to the default: that clears the saved copy.
      if (isDefault(g.persona)) storage.removeItem(PERSONA_KEY);
      else storage.setItem(PERSONA_KEY, JSON.stringify({ name, cat }));
    } catch {
      // storage full or blocked: play on in memory
    }
  });
}
