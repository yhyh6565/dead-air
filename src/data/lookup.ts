// One lookup for every letter the desk can show: scheduled letters, ladder letters (inserted by exposure),
// and the one-off "Thank you for reading me". UI code uses getLetter, never letterById directly.
import type { Letter } from './types';
import { ALL_LETTERS } from './letters';
import { LADDER } from './ladder';

/** Ladder letters L0-L5 as Letters. Their sent time is stamped when they arrive (store.stamps). */
export const LADDER_LETTERS: Letter[] = LADDER.map((l) => ({
  id: `L${l.level}`,
  act: 2,
  kind: 'ladder',
  sender: l.sender,
  sentAt: '00:00', // placeholder; the store stamps the arrival time
  sentFrom: l.sentFrom,
  lines: [{ id: `L${l.level}-1`, text: l.text }],
  rules: l.level === 5 ? ['R8'] : ['R2'],
  ...(l.level < 5 ? { ladder: l.level as 0 | 1 | 2 | 3 | 4 } : {}),
}));

/** Arrives once, right after the first on-air rejection (desk R17). Text filled by the copywriter. */
export const THANKS_LETTER: Letter = {
  id: 'X-thanks',
  act: 2,
  kind: 'wrong',
  sender: 'Anonymous',
  sentAt: '00:00', // stamped on arrival
  sentFrom: 'Unknown',
  lines: [{ id: 'X-thanks-1', text: 'Thank you to whoever is at the desk for reading me.' }],
  rules: ['R2'],
};

const EXTRA = [...LADDER_LETTERS, THANKS_LETTER];
const BY_ID = new Map([...ALL_LETTERS, ...EXTRA].map((l) => [l.id, l]));

export const getLetter = (id: string): Letter | undefined => BY_ID.get(id);

/** Every id that must not go on air. */
export const NOT_REAL: ReadonlySet<string> = new Set([...ALL_LETTERS, ...EXTRA].filter((l) => l.kind !== 'real').map((l) => l.id));
