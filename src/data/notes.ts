// Predecessor notes (docs/game-design.md section 8). The contract writes the shape and the metadata
// (who, where, when, banner). Agent C fills `lines` with the final copy and owns this file afterwards.
import type { Banner, NoteId, NotePlace } from '../state/desktopTypes';
import type { LetterLine } from './types';

export type NoteTrigger =
  | { kind: 'signin' }
  /** Minutes after 01:00. */
  | { kind: 'clock'; min: number }
  | { kind: 'count'; signal: 'deadAir' | 'loud' | 'echo' | 'flood' | 'wrongAired' | 'scrollUp'; atLeast: number }
  | { kind: 'exposure'; atLeast: number }
  | { kind: 'deskCode'; atLeast: number };

export interface Note {
  id: NoteId;
  author: { code: string; name: string };
  forCode: string;
  place: NotePlace;
  /** File name, for example 'handoff-ND-02.txt'. */
  file: string;
  /** Mail only. */
  subject?: string;
  changed: '04:44' | '04:45';
  /** Any one is enough. */
  triggers: NoteTrigger[];
  /** null: no banner. */
  banner: Omit<Banner, 'id'> | null;
  /** At most one hidden line per note. */
  lines: LetterLine[];
}

/** Order matters: nd06 first, then the order notes arrive in a normal run. */
export const NOTES: Note[] = [
  {
    id: 'nd06',
    author: { code: 'ND-06', name: 'R.' },
    forCode: 'ND-07',
    place: 'chat',
    file: 'handoff-notes.txt',
    changed: '04:44',
    triggers: [{ kind: 'signin' }],
    banner: { app: 'Chat', from: 'R. (deactivated)', text: 'handoff-notes.txt, 1 file', target: 'chat' },
    lines: [], // R.'s page lives in src/data/handoff.ts
  },
  {
    id: 'nd01',
    author: { code: 'ND-01', name: 'M.' },
    forCode: 'ND-02',
    place: 'mail',
    file: 'handoff-ND-01.txt',
    subject: 'For J.',
    changed: '04:45',
    triggers: [{ kind: 'exposure', atLeast: 2 }, { kind: 'clock', min: 75 }],
    banner: { app: 'Mail', from: 'M. (deactivated)', text: 'For J.', target: 'mail' },
    lines: [],
  },
  {
    id: 'nd05',
    author: { code: 'ND-05', name: 'K.' },
    forCode: 'ND-06',
    place: 'chat',
    file: 'handoff-ND-05.txt',
    changed: '04:45',
    triggers: [{ kind: 'count', signal: 'loud', atLeast: 1 }, { kind: 'count', signal: 'echo', atLeast: 1 }, { kind: 'clock', min: 95 }],
    banner: { app: 'Chat', from: 'K. (deactivated)', text: 'handoff-ND-05.txt, 1 file', target: 'chat' },
    lines: [],
  },
  {
    id: 'nd02',
    author: { code: 'ND-02', name: 'J.' },
    forCode: 'ND-03',
    place: 'downloads',
    file: 'handoff-ND-02.txt',
    changed: '04:45',
    triggers: [{ kind: 'count', signal: 'flood', atLeast: 1 }, { kind: 'count', signal: 'wrongAired', atLeast: 1 }, { kind: 'clock', min: 110 }],
    banner: { app: 'Files', text: 'handoff-ND-02.txt added.', target: 'files', folder: 'downloads' },
    lines: [],
  },
  {
    id: 'nd03',
    author: { code: 'ND-03', name: 'S.' },
    forCode: 'ND-04',
    place: 'downloads',
    file: 'handoff-ND-03.txt',
    changed: '04:45',
    triggers: [{ kind: 'exposure', atLeast: 1 }, { kind: 'clock', min: 118 }],
    banner: { app: 'Files', text: 'handoff-ND-03.txt added.', target: 'files', folder: 'downloads' },
    lines: [],
  },
  {
    id: 'nd04',
    author: { code: 'ND-04', name: 'D.' },
    forCode: 'ND-05',
    place: 'trash',
    file: 'handoff-ND-04.txt',
    changed: '04:45',
    triggers: [{ kind: 'count', signal: 'scrollUp', atLeast: 2 }, { kind: 'clock', min: 160 }],
    banner: { app: 'Trash', text: 'handoff-ND-04.txt moved to Trash.', target: 'files', folder: 'trash' },
    lines: [],
  },
  {
    id: 'nd07',
    author: { code: 'ND-07', name: 'ND-07' },
    forCode: 'the next desk',
    place: 'downloads',
    file: 'handoff-ND-07.txt',
    changed: '04:45',
    triggers: [{ kind: 'deskCode', atLeast: 8 }],
    banner: { app: 'Files', text: 'handoff-ND-07.txt added.', target: 'files', folder: 'downloads' },
    lines: [],
  },
];

export const NOTE_BY_ID: Record<NoteId, Note> = Object.fromEntries(NOTES.map((n) => [n.id, n])) as Record<NoteId, Note>;
