import { DEFAULT_PERSONA } from './persona';
// Public station site copy. Stub shapes; the copywriter fills the text (T11).
export interface ScheduleRow {
  time: string; // '23:00'
  show: string;
  note?: string;
  daypart: string; // row label of the week grid
  weekend?: string; // Saturday and Sunday show, when it differs
}

export interface Presenter {
  name: string;
  show: string;
  time: string; // matches a ScheduleRow.time
  photo: boolean; // false: the photo frame stays empty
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
  // Radio-station chrome (feat/radio-site).
  frequency: string; // '98.7 FM'
  dialLabel: string; // accessible name of the tuning dial
  onAir: { label: string; offLabel: string; show: string; host: string; slot: string; listen: string; stop: string; before: string; muted: string; live: string };
  days: string[]; // Mon..Sun
  weekGridLabel: string;
  presentersTitle: string;
  presenterPhotoLabel: string; // accessible name of a photo frame
  studioTitle: string;
  studioLineLabel: string;
  studioWriteLead: string;
  studioWriteButton: string;
  presenters: Presenter[];
  staff: { service: string; room: string; internal: string; nav: string };
  rosterTitle: string;
  rosterLabel: string;
  rosterCut: string; // label of the 04:45 mark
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
    { time: '06:00', daypart: 'Breakfast', show: 'Morning Drive', weekend: 'Weekend Breakfast' },
    { time: '10:00', daypart: 'Morning', show: 'The Weather and the Roads', weekend: 'Market Morning' },
    { time: '14:00', daypart: 'Afternoon', show: 'Afternoon Records' },
    { time: '19:00', daypart: 'Evening', show: 'Evening Requests', weekend: 'Evening Records' },
    { time: '23:00', daypart: 'Late', show: 'Late Music' },
    { time: '01:00', daypart: 'Overnight', show: 'The Overnight Show', note: 'Letters read on air until 04:44.' },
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
  frequency: '98.7 FM',
  dialLabel: 'Tuning dial, 98.7 FM',
  onAir: {
    label: 'On air now',
    offLabel: 'Off air',
    show: 'The Overnight Show',
    host: 'with Vic',
    slot: '01:00 to 04:44',
    listen: 'Listen live',
    stop: 'Stop listening',
    before: 'The Overnight Show starts at 01:00.',
    muted: 'Sound is off. The programme is muted. Switch sound on in the menu bar to listen.',
    live: 'Listening to the live programme.',
  },
  days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  weekGridLabel: 'Weekly schedule',
  presentersTitle: 'Presenters',
  presenterPhotoLabel: 'Photo of ',
  studioTitle: 'Write to the studio',
  studioLineLabel: 'Studio line',
  studioWriteButton: 'Write a letter',
  studioWriteLead: 'Letters are read by a person before they go on air.',
  presenters: [
    { name: 'Marta Ilves', show: 'Morning Drive', time: '06:00', photo: true },
    { name: 'Owen Pryce', show: 'The Weather and the Roads', time: '10:00', photo: true },
    { name: 'Lena Ford', show: 'Afternoon Records', time: '14:00', photo: true },
    { name: 'Hal Moreno', show: 'Evening Requests', time: '19:00', photo: true },
    { name: 'Vic', show: 'The Overnight Show', time: '01:00', photo: false },
  ],
  staff: { service: 'Staff Services', room: 'Studio B', internal: 'Internal', nav: 'Staff portal' },
  rosterTitle: 'Overnight roster',
  rosterLabel: 'Shift roster, 01:00 to 05:00',
  rosterCut: '04:45',
};

/** The studio line. The last four digits quietly carry the flat: apartment number, then the building number's last two digits (4B, 212 -> 0412). Digits only. */
export function studioLine(address: string = DEFAULT_PERSONA.address): string {
  const apt = /Apt\s+(\d+)/i.exec(address)?.[1] ?? '0';
  const bld = /(\d+)\s+\D/.exec(address)?.[1] ?? '00';
  const tail = apt.padStart(2, '0').slice(-2) + bld.padStart(2, '0').slice(-2);
  return `555-${tail}`;
}
