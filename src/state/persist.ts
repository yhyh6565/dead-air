// Persona lives in memory and localStorage only (public-site R11).
import { DEFAULT_PERSONA } from '../data/persona';
import { useGame } from './store';

export const PERSONA_KEY = 'deadair.persona';

const isDefault = (p: { name: string; cat: string }) => p.name === DEFAULT_PERSONA.name && p.cat === DEFAULT_PERSONA.cat;

/** Load the saved persona, then save every later change. Returns the unsubscribe. */
export function initPersist(storage: Storage = localStorage): () => void {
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
