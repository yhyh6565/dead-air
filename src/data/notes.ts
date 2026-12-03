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
    banner: { app: 'Chat', from: 'R. (deactivated)', text: 'handoff-notes.txt, 1 file', target: 'chat', room: 'R' },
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
    lines: [
      { id: 'nd01-1', text: 'J.,' },
      { id: 'nd01-2', text: 'The chair is lower than it looks. Sit anyway.' },
      { id: 'nd01-3', text: 'I did the night the way I was told. At 04:43 the queue was empty and I took that to mean it was over.' },
      { id: 'nd01-4', text: 'It was only quiet. Do not wait to be told.', hidden: 'I waited. The quiet part is very long.' },
      { id: 'nd01-5', text: 'The clock in the corner and the clock on the desk will not always agree. I went by the corner, and I am not there.' },
      { id: 'nd01-6', text: 'M.' },
    ],
  },
  {
    id: 'nd05',
    author: { code: 'ND-05', name: 'K.' },
    forCode: 'ND-06',
    place: 'chat',
    file: 'handoff-ND-05.txt',
    changed: '04:45',
    triggers: [{ kind: 'count', signal: 'loud', atLeast: 1 }, { kind: 'count', signal: 'echo', atLeast: 1 }, { kind: 'clock', min: 95 }],
    banner: { app: 'Chat', from: 'K. (deactivated)', text: 'handoff-ND-05.txt, 1 file', target: 'chat', room: 'K' },
    lines: [
      { id: 'nd05-1', text: 'R.,' },
      { id: 'nd05-2', text: 'The desk mic is always open. Theo calls it a hum. It is not a hum.' },
      { id: 'nd05-3', text: 'I was loud at 02:14 and nothing happened, so I was loud again.' },
      { id: 'nd05-4', text: 'After that I started answering people before they had finished. I never heard the end of a sentence again.' },
      { id: 'nd05-5', text: 'Let the others finish their sentences.', hidden: 'They finish yours.' },
      { id: 'nd05-6', text: 'Keep your hands slow.' },
      { id: 'nd05-7', text: 'K.' },
    ],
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
    lines: [
      { id: 'nd02-1', text: 'S.,' },
      { id: 'nd02-2', text: 'Some lines in a letter say one thing on the page and another when you stay on them.' },
      { id: 'nd02-3', text: 'I read one aloud to be sure. I have not stopped reading since.' },
      { id: 'nd02-4', text: 'Read the whole letter before you let it go. Do not say any of it, not even to check.', hidden: 'It was in my mouth before I heard it.' },
      { id: 'nd02-5', text: 'If the page fills with one sentence, wait. It puts everything back.' },
      { id: 'nd02-6', text: 'J.' },
    ],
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
    lines: [
      { id: 'nd03-1', text: 'D.,' },
      { id: 'nd03-2', text: 'I signed in with my own name. Everyone does the first time. The desk was polite about it.' },
      { id: 'nd03-3', text: 'Later someone in the chat asked me what I was called. I took it for a kindness.' },
      { id: 'nd03-4', text: 'Use your code. They only say the names they have been given.' },
      { id: 'nd03-5', text: 'If you are asked, leave the box empty. It will wait.', hidden: 'It said good morning, Sara. I was not on air.' },
      { id: 'nd03-6', text: 'S.' },
    ],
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
    lines: [
      { id: 'nd04-1', text: 'K.,' },
      { id: 'nd04-2', text: 'Do not go back up the list.' },
      { id: 'nd04-3', text: 'I went up to look at one I had passed. It was open when I got there. It was not the one I had read.' },
      { id: 'nd04-4', text: 'Mine was number 12.' },
      { id: 'nd04-5', text: 'When the same letter comes twice, the second is still waiting for someone to finish the first.', hidden: 'I finished it for it.' },
      { id: 'nd04-6', text: 'D.' },
    ],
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
    lines: [
      { id: 'nd07-1', text: 'To the next desk,' },
      { id: 'nd07-2', text: 'The lamp is warm when you sit down. It was warm for me too.' },
      { id: 'nd07-3', text: 'I kept feeling someone behind the chair. I did not turn round, so I cannot say who.', hidden: 'I turned round. It was me, reading.' },
      { id: 'nd07-4', text: 'The lamp stays on all night. That much is true.' },
      { id: 'nd07-5', text: 'ND-07' },
    ],
  },
];

export const NOTE_BY_ID: Record<NoteId, Note> = Object.fromEntries(NOTES.map((n) => [n.id, n])) as Record<NoteId, Note>;
