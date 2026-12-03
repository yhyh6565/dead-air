// #night-desk chat script. Shapes are the contract; the copywriter fills CHAT (Day 3).
// A line fires once, either at a clock time (minutes after 01:00) or on an event the desk can see in the store.
import type { NoteId } from '../state/desktopTypes';

export type ChatFrom = 'Dana' | 'Theo' | 'Vic' | 'R.' | 'K.';

export type ChatEvent =
  | 'signin' // desk opens (Act 1 start)
  | 'onair' // Act 2 starts (ON AIR lights)
  | 'firstDeadAir' // log.deadAirCount becomes 1
  | 'firstWrongAired' // a non-real letter is aired for the first time
  | 'firstReject' // the first on-air rejection
  | 'act3' // Act 3 starts (03:00)
  | 'act4'; // Act 4 starts (the 4B letter)

export interface ChatLine {
  id: string; // C1-dana-hello
  from: ChatFrom;
  text: string; // may use {name}, {cat}, {desk}
  at?: number; // clock minute
  on?: ChatEvent;
  /** Event lines only: shift-clock minutes to wait after the event (about 20 to 40 s on air). */
  delayMin?: number;
  /** Direct message instead of the channel. */
  dm?: boolean;
  /** This line asks the desk's name (rule R6). The desk shows a reply box after it. */
  asksName?: boolean;
  /** Shown greyed as from a deactivated account. */
  deactivated?: boolean;
  /** This line is a file card for a predecessor note. It shows once that note has been delivered (useDesktop.notes). */
  file?: NoteId;
  /** Time label shown instead of the clock, for example '04:44'. */
  time?: string;
}

export const CHAT: ChatLine[] = [
  { id: 'C1-dana-hello', from: 'Dana', on: 'signin', text: "Hi, welcome. I'm Dana, I produce. Don't worry about the first night." },
  { id: 'C1-dana-notes', from: 'Dana', on: 'signin', text: 'R. had this desk before you. They might have left you something.' },
  { id: 'C1-dana-slot', from: 'Dana', at: 3, text: 'Keep that filled when we go live.' },
  { id: 'C1-theo-hello', from: 'Theo', at: 8, text: "Theo, engineering. If the desk mic hums, that's normal. I can't fix it." },
  { id: 'C1-vic-hello', from: 'Vic', at: 16, text: 'Good evening. I am so glad someone is here.' },
  { id: 'C1-theo-signal', from: 'Theo', at: 38, text: 'Odd. The meter says we have one more listener than the transmitter does.' },
  { id: 'C2-dana-onair', from: 'Dana', on: 'onair', text: "We're live. Keep it moving." },
  { id: 'C2-dana-deadair', from: 'Dana', on: 'firstDeadAir', text: "That happens. Nobody noticed. Try to keep the slot filled, that's all." },
  { id: 'C2-vic-wrong', from: 'Vic', on: 'firstWrongAired', delayMin: 10, text: 'Oh, that was a nice one. Thank you. More like that, if you have them.' },
  { id: 'C2-theo-hiss', from: 'Theo', at: 82, text: 'Carrier has a hiss on it I did not put there. It is gone when I check.' },
  { id: 'C2-theo-count', from: 'Theo', at: 104, text: "Listener count just went up by one and I can't find where it came from." },
  { id: 'C3-dana-busy', from: 'Dana', on: 'act3', text: "Can't talk, the phones are lit. Slot, please." },
  { id: 'C3-theo-delay', from: 'Theo', at: 138, text: 'The broadcast delay is four minutes longer than it was. I did not change it.' },
  { id: 'C3-name', from: 'Vic', at: 150, asksName: true, text: "Sorry, I never caught it properly. What's your name?" },
  { id: 'C3-theo-quiet', from: 'Theo', at: 185, text: 'Nothing to report.' },
  { id: 'C4-vic', from: 'Vic', on: 'act4', text: "This one's for you." },
  { id: 'C4-dana', from: 'Dana', on: 'act4', text: 'Need one more.' },
  { id: 'C1-r-file', from: 'R.', on: 'signin', deactivated: true, file: 'nd06', time: '04:44', text: 'handoff-notes.txt' },
  { id: 'C2-k-file', from: 'K.', deactivated: true, file: 'nd05', time: '04:45', text: 'handoff-ND-05.txt' },
  { id: 'C4-r', from: 'R.', on: 'act4', deactivated: true, text: 'If it\'s read, there are two of you.' },
];
