export type LetterId = string;
export type Phase = 'public' | 'hr' | 'signin' | 'desk' | 'ending';
export type Act = 0 | 1 | 2 | 3 | 4;
export type Ending = 'missing' | 'home' | 'deadair';
export type ExposureSource = 'wrong' | 'deadair' | 'noise' | 'name';

export interface Persona {
  name: string;
  cat: string;
}

export interface SessionLog {
  aired: LetterId[];
  rejected: LetterId[];
  deadAirCount: number;
  noiseEvents: number;
  attempts: number;
}

/** State at the start of the current act. */
export interface Snapshot {
  act: Act;
  clock: number;
  exposure: number;
  noiseExposure: number;
  slot: LetterId | null;
  barLeft: number;
  inbox: LetterId[];
  aired: LetterId[];
  rejected: LetterId[];
}

export interface State {
  phase: Phase;
  act: Act;
  clock: number; // minutes after 01:00, 0..225
  exposure: number; // 0..5
  noiseExposure: number; // 0..2
  slot: LetterId | null;
  barLeft: number; // ms
  inbox: LetterId[]; // top first
  aired: LetterId[];
  rejected: LetterId[];
  deskCode: number; // 7, 8, ...
  persona: Persona;
  ending: Ending | null;
  checkpoint: Snapshot;
  log: SessionLog;
}

/** One pointer/keyboard activity sample for the VU meter. t in ms. */
export interface VuSample {
  t: number;
  pointerPxPerS: number;
  clicksPerS: number;
  scrollFast?: boolean;
  typingFast?: boolean;
}

export interface EndingCause {
  approved4B?: boolean;
}
