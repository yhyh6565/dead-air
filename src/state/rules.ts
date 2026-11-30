import {
  ACT1_END_MIN,
  ACT1_MIN_PER_LETTER,
  ACTS,
  CLICKS_RED_PER_S,
  CLOCK_END_MIN,
  EXPOSURE_MAX,
  NOISE_EXPOSURE_MAX,
  NOISE_RED_MS,
  POINTER_RED_PX_PER_S,
  PULL_BACK_CUTOFF_MS,
} from '../data/timings';
import type {
  Act,
  Ending,
  EndingCause,
  ExposureSource,
  LetterId,
  Persona,
  Snapshot,
  State,
  VuSample,
} from './types';

export type WrongSet = ReadonlySet<LetterId>;

const FIRST_DESK_CODE = 7; // assumption: first attempt is ND-07, retry gives ND-08 (design: "7, 8, ...")

const barFor = (act: Act): number => (act === 2 || act === 3 || act === 4 ? ACTS[act].barMs : 0);

/** Clock (minutes after 01:00) -> act. Boundaries 02:00, 03:00, 04:30. */
export function actForClock(clock: number): Act {
  if (clock < ACT1_END_MIN) return 1;
  if (clock < ACTS[3].startMin) return 2;
  if (clock < ACTS[4].startMin) return 3;
  return 4;
}

function snapshot(s: State): Snapshot {
  const { act, clock, exposure, noiseExposure, slot, barLeft } = s;
  return {
    act, clock, exposure, noiseExposure, slot, barLeft,
    inbox: [...s.inbox], aired: [...s.aired], rejected: [...s.rejected],
  };
}

/** Public alias for jumps (?act=N): take a checkpoint of any state. */
export const snapshotOf = (s: State): Snapshot => snapshot(s);

export function initialState(persona: Persona, inbox: LetterId[] = []): State {
  const base: State = {
    phase: 'public', act: 0, clock: 0, exposure: 0, noiseExposure: 0,
    slot: null, barLeft: 0, inbox, aired: [], rejected: [], deskCode: FIRST_DESK_CODE,
    persona, ending: null,
    checkpoint: undefined as unknown as Snapshot,
    log: { aired: [], rejected: [], deadAirCount: 0, noiseEvents: 0, attempts: 1 },
  };
  return { ...base, checkpoint: snapshot(base) };
}

/** Sign in: Act 0 -> Act 1 on the desk. */
export function startDesk(s: State): State {
  const next: State = { ...s, phase: 'desk', act: 1, clock: 0, barLeft: 0 };
  return { ...next, checkpoint: snapshot(next) };
}

function enterAct(s: State, act: Act): State {
  const next: State = { ...s, act, barLeft: barFor(act) };
  return { ...next, checkpoint: snapshot(next) };
}

function endWith(s: State, ending: Ending): State {
  return { ...s, phase: 'ending', ending };
}

const live = (s: State): boolean => s.phase === 'desk' && s.ending === null;

/** R4, R5, R11, R12, R13. Clamped 0..5; no-op in Acts 0/1/4; noise capped at 2. Exposure 5 -> Missing. */
export function addExposure(s: State, source: ExposureSource): State {
  if (!live(s) || s.act < 2 || s.act > 3) return s;
  if (source === 'noise' && s.noiseExposure >= NOISE_EXPOSURE_MAX) return s;
  if (s.exposure >= EXPOSURE_MAX) return s;
  const next: State = {
    ...s,
    exposure: s.exposure + 1,
    noiseExposure: source === 'noise' ? s.noiseExposure + 1 : s.noiseExposure,
    log: source === 'noise' ? { ...s.log, noiseEvents: s.log.noiseEvents + 1 } : s.log,
  };
  // shortcut: exposure 5 jumps straight to Missing; the UI shows the exposure-5 letter before the ending screen.
  if (next.exposure < EXPOSURE_MAX) return next;
  // L5 is read at once: record it as aired so the Missing ending shows it (once).
  const withL5: State = next.aired.includes('L5')
    ? next
    : { ...next, aired: [...next.aired, 'L5'], log: { ...next.log, aired: [...next.log.aired, 'L5'] } };
  return endWith(withL5, 'missing');
}

/** R3: Act 1 clock advances only when the player finishes an Act 1 letter. */
export function finishAct1Letter(s: State): State {
  if (!live(s) || s.act !== 1) return s;
  const clock = Math.min(ACT1_END_MIN, s.clock + ACT1_MIN_PER_LETTER);
  const next = { ...s, clock };
  return clock >= ACT1_END_MIN ? enterAct(next, 2) : next;
}

/** R9/R10. Reads the slot letter, or the top inbox letter on dead air (always +1). */
export function airSlot(s: State, wrong: WrongSet): State {
  if (!live(s)) return s;
  if (s.slot !== null) {
    const id = s.slot;
    const next: State = {
      ...s, slot: null, aired: [...s.aired, id], log: { ...s.log, aired: [...s.log.aired, id] },
    };
    return wrong.has(id) ? addExposure(next, 'wrong') : next;
  }
  const [top, ...rest] = s.inbox;
  const next: State = {
    ...s,
    inbox: rest,
    aired: top === undefined ? s.aired : [...s.aired, top],
    log: {
      ...s.log,
      aired: top === undefined ? s.log.aired : [...s.log.aired, top],
      deadAirCount: s.log.deadAirCount + 1,
    },
  };
  return addExposure(next, 'deadair'); // exactly +1, whatever the letter is
}

/** Advance real time. Clock, acts, bar. A bar end calls airSlot. */
export function tick(s: State, dtMs: number, wrong: WrongSet): State {
  let cur = s;
  let left = dtMs;
  while (left > 0 && live(cur) && cur.act >= 2) {
    const a = ACTS[cur.act as 2 | 3 | 4];
    const rate = (a.endMin - a.startMin) / a.realMs; // minutes per ms
    const toActEnd = (a.endMin - cur.clock) / rate;
    const hasBar = a.barMs > 0;
    const step = Math.min(left, toActEnd, hasBar ? cur.barLeft : Infinity);
    left -= step;
    const atActEnd = toActEnd - step < 1e-6; // epsilon absorbs float drift in the clock
    cur = {
      ...cur,
      clock: atActEnd ? a.endMin : cur.clock + step * rate,
      barLeft: hasBar ? cur.barLeft - step : 0,
    };
    if (hasBar && cur.barLeft <= 0) {
      cur = airSlot(cur, wrong);
      if (live(cur)) cur = { ...cur, barLeft: a.barMs };
    }
    if (!live(cur)) break;
    if (cur.clock >= CLOCK_END_MIN) return endWith(cur, pickEnding(cur, {})); // R14
    if (atActEnd) cur = enterAct(cur, actForClock(cur.clock));
  }
  return cur;
}

/** A new letter enters at the top of the inbox (on air). */
export function arrive(s: State, id: LetterId): State {
  if (!live(s) || s.inbox.includes(id)) return s;
  return { ...s, inbox: [id, ...s.inbox] };
}

/** Reject an inbox letter: archived. In Act 1 it also finishes the letter (R3). */
export function rejectLetter(s: State, id: LetterId): State {
  if (!live(s) || !s.inbox.includes(id)) return s;
  const next: State = {
    ...s,
    inbox: s.inbox.filter((x) => x !== id),
    rejected: [...s.rejected, id],
    log: { ...s.log, rejected: [...s.log.rejected, id] },
  };
  return s.act === 1 ? finishAct1Letter(next) : next;
}

/** Act 1 Approve: no live slot yet; the letter is accepted for later and finished (R3). */
export function approveAct1(s: State, id: LetterId): State {
  if (!live(s) || s.act !== 1 || !s.inbox.includes(id)) return s;
  return finishAct1Letter({ ...s, inbox: s.inbox.filter((x) => x !== id) });
}

/** R7: second Approve while the slot is full is refused. Act 0/1 have no live slot. A letter not in the inbox is refused too. */
export function approve(s: State, id: LetterId): { s: State; refused: boolean } {
  if (!live(s) || s.act < 2 || s.slot !== null || !s.inbox.includes(id)) return { s, refused: true };
  return { s: { ...s, slot: id, inbox: s.inbox.filter((x) => x !== id) }, refused: false };
}

/** R8: pull the slot letter back and archive it, only while barLeft > 3 s. */
export function rejectSlot(s: State): { s: State; refused: boolean } {
  if (!live(s) || s.slot === null || s.barLeft <= PULL_BACK_CUTOFF_MS) return { s, refused: true };
  const id = s.slot;
  return {
    s: { ...s, slot: null, rejected: [...s.rejected, id], log: { ...s.log, rejected: [...s.log.rejected, id] } },
    refused: false,
  };
}

/** One sample is red when pointer, clicks, fast scroll or fast typing is over its limit. */
const isRed = (v: VuSample): boolean =>
  v.pointerPxPerS > POINTER_RED_PX_PER_S || v.clicksPerS > CLICKS_RED_PER_S || !!v.scrollFast || !!v.typingFast;

/** R11: loud = the newest samples have been red continuously for more than 1.5 s. Samples sorted by t. */
export function isLoud(samples: readonly VuSample[]): boolean {
  const last = samples[samples.length - 1];
  if (last === undefined || !isRed(last)) return false;
  let start = last.t;
  for (let i = samples.length - 1; i >= 0; i--) {
    const v = samples[i]!;
    if (!isRed(v)) break;
    start = v.t;
  }
  return last.t - start > NOISE_RED_MS;
}

/** R16 order: Missing (exposure 5, approved 4B, 04:45), then Home (2-4), then Dead Air (0-1). */
export function pickEnding(s: Pick<State, 'exposure' | 'clock'>, cause: EndingCause): Ending {
  if (s.exposure >= EXPOSURE_MAX || cause.approved4B || s.clock >= CLOCK_END_MIN) return 'missing';
  return s.exposure >= 2 ? 'home' : 'deadair';
}

/** R17: restore the act-start snapshot, desk code +1, same act, Act 0 skipped. Persona and session log stay. */
export function retry(s: State): State {
  const c = s.checkpoint;
  return {
    ...s,
    ...c,
    inbox: [...c.inbox], aired: [...c.aired], rejected: [...c.rejected],
    phase: 'desk', ending: null, deskCode: s.deskCode + 1,
    checkpoint: c,
    log: { ...s.log, attempts: s.log.attempts + 1 },
  };
}
