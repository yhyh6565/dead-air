// Public station site copy. Stub shapes; the copywriter fills the text (T11).
export interface ScheduleRow {
  time: string; // '23:00'
  show: string;
  note?: string;
}

export interface SiteCopy {
  station: string; // 'Night Signal FM'
  tagline: string; // 'On air since 1974.'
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
  brandMeta: string; // small line beside the wordmark
  // Added by T07 (UI labels). Placeholder values; the copywriter fills them.
  scheduleTitle: string;
  aboutTitle: string;
  archiveTitle: string;
  archiveEmpty: string; // shown while ARCHIVE has no transcripts
  sendLetterTitle: string;
  sendLetterLabel: string; // label of the letter text area
  sendLetterSubmit: string;
  hrConfirmLabel: string; // per-field button
  hrConfirmedLabel: string; // same button once confirmed
  hrConfirmedMark: string; // shown before the confirmed label (decorative)
  hrContinueLabel: string;
  hrInvalid: string; // shown when a typed field is empty or over 20 characters
  mapLabel: string; // accessible name of the commute map
  mapStreet: string; // 'Hale St'
  signInCodeLabel: string;
  signInButton: string;
  // Added with the Browser frame (v7).
  navHome: string;
  menuLabel: string; // accessible name of the site menu
  teamLinkLabel: string; // HR portal link, shown once the details are confirmed
  teamTitle: string;
  teamBack: string; // Team page: back to the HR portal (before the shift)
  addressLabel: string; // accessible name of the read-only address bar
  confirmedStamp: string; // last line of the second Browser window (era 3)
}

export const SITE: SiteCopy = {
  station: 'Night Signal FM',
  tagline: 'On air since 1974.',
  about: [
    'Night Signal FM is a small local station. We play music, read the weather and read your letters.',
    'The overnight show runs from 01:00 until 04:44. Most of our listeners are up late.',
    'We read every letter, usually the same night.',
  ],
  schedule: [
    { time: '06:00', show: 'Morning Drive' },
    { time: '10:00', show: 'The Weather and the Roads' },
    { time: '14:00', show: 'Afternoon Records' },
    { time: '19:00', show: 'Evening Requests' },
    { time: '23:00', show: 'Late Music' },
    { time: '01:00', show: 'The Overnight Show', note: 'Letters read on air until 04:44.' },
  ],
  sendLetterIntro: [
    'Write to the overnight show. Tell us what you are listening to, or who is listening with you.',
    'Letters are read by a person before they go on air. Not every letter is read out.',
  ],
  sendLetterThanks: 'Thanks for your letter. We read every one, usually the same night.',
  staffLinkLabel: 'Staff',
  hrTitle: 'Confirm your details for payroll',
  hrIntro: 'Please confirm each detail below so we can set up your first shift. It takes about a minute.',
  signInTitle: 'Desk sign-in',
  signInHelp: 'Your desk code is on your offer letter. If it does not work, contact the station.',
  narrowNote: 'This shift is best on a desktop.',
  brandMeta: 'Overnight 01:00-04:44',
  scheduleTitle: 'Schedule',
  aboutTitle: 'About the station',
  archiveTitle: 'Archive',
  archiveEmpty: 'No transcripts yet.',
  sendLetterTitle: 'Send a letter',
  sendLetterLabel: 'Your letter',
  sendLetterSubmit: 'Send',
  hrConfirmLabel: 'Confirm',
  hrConfirmedLabel: 'Confirmed',
  hrConfirmedMark: '✓',
  hrContinueLabel: 'Continue',
  hrInvalid: 'Enter 1 to 20 characters.',
  mapLabel: 'Commute map',
  mapStreet: 'Hale St',
  signInCodeLabel: 'Desk code',
  signInButton: 'Sign in',
  navHome: 'Home',
  menuLabel: 'Station site',
  teamLinkLabel: 'Team',
  teamTitle: 'Team',
  teamBack: 'Back to the portal',
  addressLabel: 'Page address',
  confirmedStamp: 'Last confirmed 04:45.',
};
