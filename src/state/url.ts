// Judge/test shortcuts: ?press=1, ?act=N[&exposure=N]. Never shown in-world.
import { DEFAULT_PERSONA } from '../data/persona';
import { useGame } from './store';

/** Whole number in [min, max] from a query value, else null. "2.5", "", "abc", " 3" give null. */
function intParam(v: string | null, min: number, max: number): number | null {
  if (v === null || !/^\d+$/.test(v)) return null;
  const n = Number(v);
  return n >= min && n <= max ? n : null;
}

export function initFromUrl(search: string): void {
  const q = new URLSearchParams(search);
  const g = useGame.getState();
  if (q.get('press') === '1') {
    g.setPersona({ name: DEFAULT_PERSONA.name, cat: DEFAULT_PERSONA.cat });
    g.signIn();
  }
  const act = intParam(q.get('act'), 1, 4);
  if (act !== null) {
    useGame.getState().jumpTo(act as 1 | 2 | 3 | 4, intParam(q.get('exposure'), 0, 4) ?? 0);
  }
}
