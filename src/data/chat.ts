// #night-desk chat script. Shapes are the contract; the copywriter fills CHAT (Day 3).
// A line fires once, either at a clock time (minutes after 01:00) or on an event the desk can see in the store.
export type ChatFrom = 'Dana' | 'Theo' | 'Vic' | 'R.';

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
  /** Direct message instead of the channel. */
  dm?: boolean;
  /** This line asks the desk's name (rule R6). The desk shows a reply box after it. */
  asksName?: boolean;
  /** Shown greyed as from a deactivated account. */
  deactivated?: boolean;
}

export const CHAT: ChatLine[] = [];
