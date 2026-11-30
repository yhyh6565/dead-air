// Public station site copy. Stub shapes; the copywriter fills the text (T11).
export interface ScheduleRow {
  time: string; // '23:00'
  show: string;
  note?: string;
}

export interface SiteCopy {
  station: string; // 'Night Signal FM'
  tagline: string; // 'On air since 1974. Nobody has asked us to stop.'
  about: string[];
  schedule: ScheduleRow[];
  sendLetterIntro: string[];
  sendLetterThanks: string; // shown after a normal submit
  staffLinkLabel: string; // small footer link that opens the HR portal
  hrTitle: string; // 'Confirm your details for payroll'
  hrIntro: string;
  signInTitle: string;
  signInHelp: string;
  narrowNote: string; // 'This shift is best on a desktop.'
}

export const SITE: SiteCopy = {
  station: 'Night Signal FM',
  tagline: 'On air since 1974. Nobody has asked us to stop.',
  about: [],
  schedule: [],
  sendLetterIntro: [],
  sendLetterThanks: 'Thanks for your letter. We read every one, usually the same night.',
  staffLinkLabel: 'Staff',
  hrTitle: 'Confirm your details for payroll',
  hrIntro: '',
  signInTitle: 'Desk sign-in',
  signInHelp: '',
  narrowNote: 'This shift is best on a desktop.',
};
