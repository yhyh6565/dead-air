// The one Zustand store. It holds State plus a little UI state, and only calls rules.ts.
// Contract for UI code: read fields with selectors (useGame((g) => g.act)); call actions; never mutate.
import { create } from 'zustand';
import type { LetterId, Persona, State } from './types';
import * as R from './rules';
import { ACT1_LETTERS, ACT2_LETTERS, ACT3_LETTERS, FINAL_LETTER, WRONG_IDS } from '../data/letters';
import { DEFAULT_PERSONA } from '../data/persona';
import { ACTS, ARRIVAL_MS, INBOX_START } from '../data/timings';

const ids = (xs: { id: string }[]) => xs.map((x) => x.id);
const QUEUE: Record<2 | 3, LetterId[]> = { 2: ids(ACT2_LETTERS), 3: ids(ACT3_LETTERS) };

export interface GameStore extends State {
  /** UI: letter open in the letter view. */
  selected: LetterId | null;
  /** UI: performance.now() of the last refused Approve (Slot shakes when it changes). */
  refusedAt: number;
  /** Letters not yet arrived in the current act (arrival order). */
  pending: LetterId[];
  /** ms until the next arrival. */
  arrivalLeft: number;
  /** Act 4: the 4B letter was rejected, Sign out is now offered. */
  rejected4B: boolean;

  goTo(phase: 'public' | 'hr' | 'signin'): void;
  setPersona(p: Partial<Persona>): void;
  signIn(): void;
  select(id: LetterId | null): void;
  approve(id: LetterId): void;
  reject(id: LetterId): void;
  rejectSlot(): void;
  signOut(): void;
  retry(): void;
  newShift(): void;
  /** Advance real time. Called by the desk's single rAF loop. */
  tick(dtMs: number): void;
  /** Jump for judges/tests (?act=N&exposure=N). Never shown in-world. */
  jumpTo(act: 1 | 2 | 3 | 4, exposure: number): void;
}

const defaultPersona = (): Persona => ({ name: DEFAULT_PERSONA.name, cat: DEFAULT_PERSONA.cat });

function fresh(persona: Persona = defaultPersona()) {
  return {
    ...R.initialState(persona, ids(ACT1_LETTERS)),
    selected: null as LetterId | null,
    refusedAt: 0,
    pending: [] as LetterId[],
    arrivalLeft: 0,
    rejected4B: false,
  };
}

/** When the act changes, load that act's letters. */
function onActChange(prev: State, next: State) {
  if (next.act === prev.act || next.phase !== 'desk') return {};
  if (next.act === 2 || next.act === 3) {
    const q = QUEUE[next.act];
    const start = q.slice(0, INBOX_START[next.act]).reverse(); // first letter ends on top
    let s = next;
    for (const id of start) s = R.arrive(s, id);
    return { ...s, pending: q.slice(INBOX_START[next.act]), arrivalLeft: ARRIVAL_MS[next.act] };
  }
  if (next.act === 4) {
    return { ...next, inbox: [FINAL_LETTER.id], slot: null, selected: FINAL_LETTER.id, pending: [] };
  }
  return {};
}

export const useGame = create<GameStore>()((set, get) => {
  /** Apply a rules result, then load the new act if it changed. */
  const apply = (next: State) => {
    const prev = get();
    set({ ...next, ...onActChange(prev, next) });
  };

  return {
    ...fresh(),

    goTo: (phase) => set({ phase }),
    setPersona: (p) => set((g) => ({ persona: { ...g.persona, ...p } })),
    signIn: () => apply(R.startDesk(get())),
    select: (id) => set({ selected: id }),

    approve: (id) => {
      const g = get();
      if (g.act === 1) {
        apply(R.approveAct1(g, id));
        set({ selected: null });
        return;
      }
      if (g.act === 4 && id === FINAL_LETTER.id) {
        // Vic reads it: record it as aired so the Missing ending shows this letter.
        return set({
          phase: 'ending',
          ending: R.pickEnding(g, { approved4B: true }),
          aired: [...g.aired, id],
          log: { ...g.log, aired: [...g.log.aired, id] },
        });
      }
      const r = R.approve(g, id);
      if (r.refused) return set({ refusedAt: performance.now() });
      apply(r.s);
      set({ selected: null });
    },

    reject: (id) => {
      const g = get();
      apply(R.rejectLetter(g, id));
      set({ selected: null, rejected4B: g.act === 4 && id === FINAL_LETTER.id ? true : get().rejected4B });
    },

    rejectSlot: () => {
      const r = R.rejectSlot(get());
      if (r.refused) return set({ refusedAt: performance.now() });
      apply(r.s);
    },

    signOut: () => {
      const g = get();
      if (g.act !== 4 || !g.rejected4B) return;
      set({ phase: 'ending', ending: R.pickEnding(g, {}) });
    },

    retry: () => {
      const g = get();
      const next = R.retry(g);
      const reload = next.act >= 2 ? onActChange({ ...next, act: 0 } as State, next) : {};
      set({ ...next, selected: null, rejected4B: false, ...reload });
    },

    newShift: () => set(fresh()),

    tick: (dtMs) => {
      const g = get();
      if (g.phase !== 'desk') return;
      apply(R.tick(g, dtMs, WRONG_IDS));
      const after = get();
      if ((after.act === 2 || after.act === 3) && after.pending.length > 0 && after.act === g.act) {
        // A long dt can span several arrivals; deliver each one.
        let cur: State = after;
        let pending = after.pending;
        let left = after.arrivalLeft - dtMs;
        while (left <= 0 && pending.length > 0) {
          cur = R.arrive(cur, pending[0]!);
          pending = pending.slice(1);
          left += ARRIVAL_MS[after.act];
        }
        set({ ...cur, pending, arrivalLeft: left });
      }
    },

    jumpTo: (act, exposure) => {
      const base = fresh(get().persona);
      let s: State = R.startDesk(base);
      if (act >= 2) {
        const a = ACTS[act as 2 | 3 | 4];
        s = { ...s, act, clock: a.startMin, barLeft: a.barMs, inbox: [] };
      }
      s = { ...s, exposure: Math.max(0, Math.min(4, Math.trunc(exposure) || 0)) };
      s = { ...s, ...onActChange({ ...s, act: 0 } as State, s) };
      s = { ...s, checkpoint: R.snapshotOf(s) };
      set({ ...base, ...s });
    },
  };
});
