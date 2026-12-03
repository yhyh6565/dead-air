// Interface words for the desktop shell. In-world content lives in src/data/.
import type { WindowId } from './layout';

export const APP_NAME: Record<WindowId, string> = {
  desk: 'Desk',
  chat: 'Chat',
  notes: 'Notes',
  mail: 'Mail',
  files: 'Files',
  browser: 'Browser',
  browser2: 'Browser',
};

/** The Desk window's title bar: studio, desk, and the desk code (ND-07, ND-08 after a new sign-in). */
export const deskWindowTitle = (code: number) => `Studio B \u00b7 Letter desk \u00b7 ND-${String(code).padStart(2, '0')}`;

export const SHELL = {
  system: 'Night Signal',
  desktop: 'Desktop',
  menuLabels: ['File', 'View', 'Help'],
  onAir: 'ON AIR',
  live: 'live',
  off: 'off',
  mic: 'Desk mic',
  listening: 'Listening',
  weekday: 'Thu',
  dock: 'Dock',
  close: 'Close',
  notNow: 'Not now.',
  skipDesk: 'Skip to Desk',
  skipWindows: 'Skip to windows',
  narrowNote: 'This shift is best on a desktop.',
  noFile: 'No file.',
  unread: 'unread',
  newFiles: 'new',
  trashFull: 'full',
  trashEmpty: 'empty',
  soundPrompt: 'This shift is easier with headphones.',
  soundOn: 'Turn sound on',
  soundQuiet: 'Keep it quiet',
} as const;

export const FOLDER_NAME = { downloads: 'Downloads', trash: 'Trash' } as const;
export const PAGE_NAME = { home: 'Home', archive: 'Archive', send: 'Send a letter', hr: 'Staff portal', team: 'Team', signin: 'Sign in' } as const;

/** Silence before the Browser opens at an ending (matches the bridge's 2.5 s). */
export const ENDING_SILENCE_MS = 2500;
