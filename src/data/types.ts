export type ActNo = 1 | 2 | 3 | 4;
export type LetterKind = 'real' | 'wrong' | 'ladder' | 'staff' | 'duplicate' | 'final';

export interface LetterLine {
  id: string;
  /** What the line says on the page. */
  text: string;
  /** What the line really says. Shown only under the cursor. */
  hidden?: string;
}

export interface Letter {
  id: string; // A2-weather
  act: ActNo;
  kind: LetterKind;
  sender: string;
  sentAt: string; // 'HH:MM', 24 h
  sentFrom: string;
  lines: LetterLine[];
  rules: ('R2' | 'R3' | 'R4' | 'R8')[]; // why it is wrong; empty for real
  ladder?: 0 | 1 | 2 | 3 | 4;
}

export interface PersonaField {
  id: string;
  label: string;
  value: string;
  editable: boolean;
}

export type PersonaId =
  | 'name'
  | 'desk'
  | 'address'
  | 'commute'
  | 'cat'
  | 'coat'
  | 'key'
  | 'emergency'
  | 'start';

/** Plain values used to fill the name and cat slots. */
export type Persona = Record<PersonaId, string>;

export interface HandoffComment {
  by: string;
  text: string;
  /** 'last-shift' = R.'s last night. 'tonight-01:00' = stamped with tonight's date at 01:00. */
  stamp: 'last-shift' | 'tonight-01:00';
}

export interface HandoffRule {
  id: string; // R1..R9
  text: string;
  struck?: boolean;
  comment?: HandoffComment;
}

export interface HandoffDoc {
  title: string;
  normal: string[];
  rulesHeading: string;
  rules: HandoffRule[];
  /** Appears when the doc opens at 01:00. Never explained. */
  finalComment: HandoffComment;
}

export interface StaffLogLine {
  at: string; // 'HH:MM'
  text: string;
}

export interface StaffEntry {
  code: string; // ND-01
  name: string;
  status: 'Missing';
  log: StaffLogLine[];
}

export interface LadderLine {
  level: 0 | 1 | 2 | 3 | 4 | 5;
  sender: string;
  sentFrom: string;
  /** May contain the name slot (L5 only) and the cat slot. L5 is stamped with the clock when it is sent. */
  text: string;
}
