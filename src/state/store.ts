// The one Zustand store. It holds State plus a little UI state, and only calls rules.ts.
// Contract for UI code: read fields with selectors (useGame((g) => g.act)); call actions; never mutate.
import { create } from 'zustand';
import type { LetterId, Persona, State } from './types';
import * as R from './rules';
import { ACT1_LETTERS, ACT2_LETTERS, ACT3_LETTERS, FINAL_LETTER } from '../data/letters';
import { NOT_REAL, getLetter } from '../data/lookup';
import { DEFAULT_PERSONA } from '../data/persona';
import { ACTS, ECHO_MAX_PER_SHIFT, FLOOD_MAX } from '../data/timings';
import type { Colleague } from '../data/contamination';
import { visibleScripted } from './chatFeed';
import { bySentTime, sentMin } from './schedule';
import * as L from './ladder';

const ids = (xs: { id: string }[]) => xs.map((x) => x.id);
// Arrival order = sent-time order (schedule.ts).
const QUEUE: Record<2 | 3, LetterId[]> = { 2: ids(bySentTime(ACT2_LETTERS)), 3: ids(bySentTime(ACT3_LETTERS)) };
const SENT: Record<LetterId, number> = Object.fromEntries(
  [...ACT2_LETTERS, ...ACT3_LETTERS].map((l) => [l.id, sentMin(l.sentAt)]),
);

export interface GameStore extends State {
  /** UI: letter open in the letter view. */
  selected: LetterId | null;
  /** UI: performance.now() of the last refused Approve (Slot shakes when it changes). */
  refusedAt: number;
  /** Letters not yet arrived in the current act (sent-time order). */
  pending: LetterId[];
  /** Sent time ('HH:MM') stamped on arrival for letters without a fixed one (ladder, thanks). UI: stamps[id] ?? letter.sentAt. */
  stamps: Record<LetterId, string>;
  /** Ladder letters / X-thanks waiting to arrive (released right after the next scheduled arrival). */
  queued: LetterId[];
  /** Copy of `queued` taken when the current act started; retry restores it. */
  queuedAtActStart: LetterId[];
  /** Act 4: the 4B letter was rejected, Sign out is now offered. */
  rejected4B: boolean;
  /** v6 M1: running or finished bursts, in the order they started. */
  contam: { who: Colleague; elapsed: number }[];
  /** v6 M1: deactivated colleagues -> ids of the scripted lines they had said by then. */
  gone: Partial<Record<Colleague, string[]>>;
  /** Copy of `gone` at the start of the current act; retry restores it. */
  goneAtActStart: Partial<Record<Colleague, string[]>>;
  /** v6 M2: hidden lines the player has seen (hover or focus). Nothing renders from it. */
  revealed: Record<string, true>;
  /** v6 M2: floods played this shift (max FLOOD_MAX). */
  floodCount: number;
  /** v6 M2: input locked and the shift clock paused. */
  locked: boolean;
  chatReplies: Record<string, string>;
  /** v6 M3: replayed spells this shift, and Theo lines posted for them. */
  echoes: number;
  echoLines: number;
  /** Shift clock minute at which a wrong letter first aired (null before). Lets the desk delay Vic's one chat reaction. */
  wrongAiredAt: number | null;
  /** v7: attempts to scroll back up the inbox this shift (note nd04). Kept by retry, cleared by newShift. */
  scrollUps: number;

  goTo(phase: 'public' | 'hr' | 'signin'): void;
  setPersona(p: Partial<Persona>): void;
  signIn(): void;
  select(id: LetterId | null): void;
  /** True when the letter was accepted (Act 1: finished; later acts: moved to the slot; 4B: shift ends). */
  approve(id: LetterId): boolean;
  reject(id: LetterId): void;
  rejectSlot(): void;
  signOut(): void;
  retry(): void;
  newShift(): void;
  /** Advance real time. Called by the desk's single rAF loop. */
  tick(dtMs: number): void;
  /** The desk was loud (VU red > 1.5 s). Called by the noise hook once per loud spell. */
  noise(): void;
  /** The player sent a chat reply. Contains the persona name -> exposure (rule R6). */
  answerChat(text: string): void;
  /** Remember the reply shown under a chat line (one per line). */
  recordReply(key: string, text: string): void;
  /** v6 M2: the player saw this hidden line. */
  markRevealed(lineId: string): void;
  /** v6 M2: a flood starts (lock + count) / ends (unlock). */
  beginFlood(): void;
  endFlood(): void;
  /** v6 M3: a recorded spell is replayed on air. Theo posts one line if he is still here. */
  echo(): void;
  /** v7: the reader tried to scroll back up the inbox. */
  noteScrollBack(): void;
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
    stamps: {} as Record<LetterId, string>,
    queued: [] as LetterId[],
    queuedAtActStart: [] as LetterId[],
    rejected4B: false,
    contam: [] as GameStore['contam'],
    gone: {} as GameStore['gone'],
    goneAtActStart: {} as GameStore['goneAtActStart'],
    revealed: {} as Record<string, true>,
    floodCount: 0,
    locked: false,
    echoes: 0,
    echoLines: 0,
    /** Chat replies by line key. In the store so closing Chat cannot ask (and count) the name twice. */
    chatReplies: {} as Record<string, string>,
    scrollUps: 0,
    wrongAiredAt: null as number | null,
  };
}

type Slice = { s: State; pending: LetterId[]; queued: LetterId[]; stamps: Record<LetterId, string> };

/** Deliver L0 if due, then every pending letter whose sent time the clock has reached (newest ends on top).
 *  After a scheduled arrival, every queued ladder/thanks letter follows it; with nothing scheduled left they arrive at once. */
function deliverDue(x: Slice): Slice {
  let { s, pending, queued, stamps } = x;
  const take = (r: { s: State; ex: L.Extras }) => {
    s = r.s;
    queued = r.ex.queued;
    stamps = r.ex.stamps;
  };
  const flush = () => {
    if (queued.length > 0) take(L.release(s, { queued, stamps }, queued));
  };
  take(L.releaseL0(s, { queued, stamps }));
  while (pending.length > 0 && SENT[pending[0]!]! <= s.clock) {
    s = R.arrive(s, pending[0]!);
    pending = pending.slice(1);
    flush();
  }
  if (pending.length === 0) flush();
  const inbox = newestFirst(s.inbox, stamps);
  // Keep the same object when nothing moved, so tick() does not set the store every frame.
  return { s: inbox === s.inbox ? s : { ...s, inbox }, pending, queued, stamps };
}

/** Review 2: the inbox reads like a real feed -- newest sent time on top (stamped time for ladder/thanks). */
function newestFirst(inbox: LetterId[], stamps: Record<LetterId, string>): LetterId[] {
  const at = (id: LetterId) => sentMin(stamps[id] ?? getLetter(id)?.sentAt ?? '00:00');
  const sorted = [...inbox].sort((a, b) => at(b) - at(a)); // stable: same minute keeps arrival order
  return sorted.every((id, i) => id === inbox[i]) ? inbox : sorted;
}

/** When the act changes, load that act's letters. */
function onActChange(prev: State, next: State, g: Pick<GameStore, 'queued' | 'stamps'>) {
  if (next.act === prev.act || next.phase !== 'desk') return {};
  if (next.act === 2 || next.act === 3) {
    const d = deliverDue({ s: next, pending: QUEUE[next.act], queued: g.queued, stamps: g.stamps });
    return { ...d.s, pending: d.pending, queued: d.queued, stamps: d.stamps, queuedAtActStart: g.queued };
  }
  if (next.act === 4) {
    return { ...next, inbox: [FINAL_LETTER.id], slot: null, selected: FINAL_LETTER.id, pending: [], queued: [], queuedAtActStart: [] };
  }
  return {};
}

export const useGame = create<GameStore>()((set, get) => {
  /** Apply a rules result, then load the new act if it changed. */
  const apply = (next: State) => {
    const prev = get();
    const queued = L.queueRise(next, prev.exposure, prev.queued);
    let stamps = prev.stamps;
    if (next.exposure >= 5 && prev.exposure < 5) stamps = { ...stamps, L5: L.clockStamp(next.clock) };
    const v6: Partial<GameStore> = {};
    if (next.act !== prev.act) v6.goneAtActStart = prev.gone;
    if (R.wrongFromSlot(prev, next, NOT_REAL)) {
      const who = R.nextContaminated(prev.contam.map((c) => c.who));
      if (who) v6.contam = [...prev.contam, { who, elapsed: 0 }];
    }
    if (prev.wrongAiredAt === null && next.aired.some((id) => NOT_REAL.has(id))) v6.wrongAiredAt = next.clock;
    set({ ...next, queued, stamps, ...v6, ...onActChange(prev, next, { queued, stamps }) });
  };

  return {
    ...fresh(),

    goTo: (phase) => set({ phase }),
    setPersona: (p) => set((g) => ({ persona: { ...g.persona, ...p } })),
    signIn: () => apply(R.startDesk(get())),
    select: (id) => {
      if (!get().locked) set({ selected: id });
    },

    approve: (id) => {
      const g = get();
      if (g.locked) return false; // v6 M2: the lock holds even if a click slips past the overlay
      if (g.act === 1) {
        const r1 = R.approveAct1(g, id);
        apply(r1);
        set({ selected: null });
        return r1 !== g;
      }
      if (g.act === 4 && id === FINAL_LETTER.id) {
        // Vic reads it: record it as aired so the Missing ending shows this letter.
        set({
          phase: 'ending',
          ending: R.pickEnding(g, { approved4B: true }),
          aired: [...g.aired, id],
          log: { ...g.log, aired: [...g.log.aired, id] },
        });
        return true;
      }
      const r = R.approve(g, id);
      if (r.refused) {
        set({ refusedAt: performance.now() });
        return false;
      }
      apply(r.s);
      set({ selected: null });
      return true;
    },

    reject: (id) => {
      const g = get();
      if (g.locked) return;
      apply(R.rejectLetter(g, id));
      // R17: the first on-air reject of an inbox letter queues X-thanks (queueThanks makes it once per attempt).
      if ((g.act === 2 || g.act === 3) && g.inbox.includes(id)) set((x) => ({ queued: L.queueThanks(x, x.queued) }));
      set({ selected: null, rejected4B: g.act === 4 && id === FINAL_LETTER.id ? true : get().rejected4B });
    },

    rejectSlot: () => {
      if (get().locked) return;
      const r = R.rejectSlot(get());
      if (r.refused) return set({ refusedAt: performance.now() });
      apply(r.s);
    },

    signOut: () => {
      const g = get();
      if (g.locked) return;
      if (g.act !== 4 || !g.rejected4B) return;
      set({ phase: 'ending', ending: R.pickEnding(g, {}) });
    },

    retry: () => {
      const g = get();
      const next = R.retry(g);
      // Retry: the waiting queue goes back to its act-start copy; arrived-ness is recomputed from the restored lists.
      const queued = g.queuedAtActStart;
      const stamps = L.pruneStamps(next, g.stamps);
      const reload = next.act >= 2 ? onActChange({ ...next, act: 0 } as State, next, { queued, stamps }) : {};
      const gone = g.goneAtActStart;
      const contam = g.contam.filter((c) => gone[c.who] !== undefined);
      // A wrong letter aired before this act is long past: its chat reaction is due at once.
      const wrongAiredAt = next.aired.some((id) => NOT_REAL.has(id)) ? 0 : null;
      set({ ...next, queued, stamps, selected: null, rejected4B: false, ...reload, gone, contam, locked: false, wrongAiredAt });
    },

    newShift: () => set(fresh()),

    tick: (dtMs) => {
      const g = get();
      if (g.phase !== 'desk' || g.locked) return;
      if (g.contam.some((c) => !g.gone[c.who])) {
        // v6 M1: burst time runs on the shift's own ticks, so a flood lock pauses it too.
        const contam = g.contam.map((c) => (g.gone[c.who] ? c : { ...c, elapsed: c.elapsed + dtMs }));
        const gone = { ...g.gone };
        for (const c of contam) {
          if (!gone[c.who] && R.burstGone(c.elapsed)) {
            gone[c.who] = visibleScripted({ ...g, gone }).filter((l) => l.from === c.who).map((l) => l.id);
          }
        }
        set({ contam, gone });
      }
      apply(R.tick(get(), dtMs, NOT_REAL));
      const after = get();
      if ((after.act === 2 || after.act === 3) && after.act === g.act) {
        // A long dt can span several arrivals; deliverDue handles all that are due.
        const d = deliverDue({ s: after, pending: after.pending, queued: after.queued, stamps: after.stamps });
        if (d.s !== after) set({ ...d.s, pending: d.pending, queued: d.queued, stamps: d.stamps });
      }
    },

    noise: () => get().locked || apply(R.addExposure(get(), 'noise')),

    answerChat: (text) => {
      const g = get();
      if (g.locked) return;
      const name = g.persona.name.trim().toLowerCase();
      if (name && text.toLowerCase().includes(name)) apply(R.addExposure(g, 'name'));
    },

    recordReply: (key, text) => {
      if (get().chatReplies[key] === undefined) set((g) => ({ chatReplies: { ...g.chatReplies, [key]: text } }));
    },

    markRevealed: (lineId) => {
      if (!get().revealed[lineId]) set((g) => ({ revealed: { ...g.revealed, [lineId]: true } }));
    },
    beginFlood: () => set((g) => ({ locked: true, floodCount: Math.min(FLOOD_MAX, g.floodCount + 1) })),
    endFlood: () => set({ locked: false }),
    echo: () => {
      const g = get();
      if (g.echoes >= ECHO_MAX_PER_SHIFT) return;
      set({ echoes: g.echoes + 1, echoLines: g.gone.Theo ? g.echoLines : g.echoLines + 1 });
    },

    noteScrollBack: () => set((g) => ({ scrollUps: g.scrollUps + 1 })),

    jumpTo: (act, exposure) => {
      const base = fresh(get().persona);
      let s: State = R.startDesk(base);
      if (act >= 2) {
        const a = ACTS[act as 2 | 3 | 4];
        s = { ...s, act, clock: a.startMin, barLeft: a.barMs, inbox: [] };
      }
      s = { ...s, exposure: Math.max(0, Math.min(4, Math.trunc(exposure) || 0)) };
      s = { ...s, ...onActChange({ ...s, act: 0 } as State, s, { queued: [], stamps: {} }) };
      s = { ...s, checkpoint: R.snapshotOf(s) };
      set({ ...base, ...s });
    },
  };
});
