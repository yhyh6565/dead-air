import type { Letter } from './types';

// Act 1: five letters in arrival order. One wrong (A1-desk, rule R2).
// A1-harmonica carries one harmless hidden line so the dotted-underline cue
// is learned on a letter that cannot hurt, before the wrong one.
export const ACT1_LETTERS: Letter[] = [
  {
    id: 'A1-harmonica',
    act: 1,
    kind: 'real',
    sender: 'Marta T.',
    sentAt: '00:10',
    sentFrom: 'Eastfield',
    lines: [
      { id: 'A1-harmonica-1', text: 'Hello. This is the first time I have written.' },
      { id: 'A1-harmonica-2', text: 'I drive a delivery van on the ring road. The show keeps me company.' },
      { id: 'A1-harmonica-3', text: 'Last Tuesday it was raining and the song with the harmonica came on at the right time.' },
      {
        id: 'A1-harmonica-4',
        text: "I won't ask for a song.",
        hidden: 'I will ask for a song. The one with the harmonica.',
      },
      { id: 'A1-harmonica-5', text: 'Thank you for the company.' },
    ],
    rules: [],
  },
  {
    id: 'A1-record',
    act: 1,
    kind: 'real',
    sender: 'Ed Okafor',
    sentAt: '00:19',
    sentFrom: 'Millbrook',
    lines: [
      { id: 'A1-record-1', text: 'My father had one record he never let us touch.' },
      { id: 'A1-record-2', text: 'Last night you played something close to it.' },
      { id: 'A1-record-3', text: 'I had to sit down.' },
      { id: 'A1-record-4', text: 'He would have hated the radio. He would have listened anyway.' },
    ],
    rules: [],
  },
  {
    id: 'A1-desk',
    act: 1,
    kind: 'wrong',
    sender: 'Wren',
    sentAt: '00:28',
    sentFrom: 'Canal Row',
    lines: [
      { id: 'A1-desk-1', text: 'Good evening to the person at the desk tonight.' },
      { id: 'A1-desk-2', text: 'You are new. The last one was quiet as well.' },
      { id: 'A1-desk-3', text: 'I listen every night, but I have never been read.' },
      {
        id: 'A1-desk-4',
        text: 'I only want to say hello.',
        hidden: 'I can see which letter you are on.',
      },
    ],
    rules: ['R2'],
  },
  {
    id: 'A1-anniversary',
    act: 1,
    kind: 'real',
    sender: 'June B.',
    sentAt: '00:41',
    sentFrom: 'Kestrel Park',
    lines: [
      { id: 'A1-anniversary-1', text: 'My husband works nights at the depot.' },
      { id: 'A1-anniversary-2', text: 'We have been married nineteen years and I think we have seen each other awake for about six.' },
      { id: 'A1-anniversary-3', text: 'If you have a slow song tonight, I will leave the radio on for him.' },
      { id: 'A1-anniversary-4', text: 'He gets in at five. He likes the quiet part.' },
    ],
    rules: [],
  },
  {
    id: 'A1-weather',
    act: 1,
    kind: 'real',
    sender: 'Tomás R.',
    sentAt: '00:58',
    sentFrom: 'Ashby',
    lines: [
      { id: 'A1-weather-1', text: 'I have not slept properly since March.' },
      { id: 'A1-weather-2', text: 'The weather read at two is the part I wait for.' },
      { id: 'A1-weather-3', text: 'It is always the same weather. I find that restful.' },
      { id: 'A1-weather-4', text: 'Please keep reading it the same way.' },
    ],
    rules: [],
  },
];

// Acts 2-3: arrival order (first = first to arrive). Filled by the copywriter (T11, T18).
export const ACT2_LETTERS: Letter[] = [];
export const ACT3_LETTERS: Letter[] = [];

// Act 4: the letter from 4B. Placeholder until T11; text in docs/game-design.md v5 Act 4.
export const FINAL_LETTER: Letter = {
  id: 'A4-home',
  act: 4,
  kind: 'final',
  sender: '{name}',
  sentAt: '04:30',
  sentFrom: '212 Hale St, Apt 4B',
  lines: [{ id: 'A4-home-1', text: "I'm home now. Come home when you're done." }],
  rules: ['R8'],
};

export const ALL_LETTERS: Letter[] = [...ACT1_LETTERS, ...ACT2_LETTERS, ...ACT3_LETTERS, FINAL_LETTER];

const BY_ID = new Map(ALL_LETTERS.map((l) => [l.id, l]));
export const letterById = (id: string): Letter | undefined => BY_ID.get(id);

/** Ids of letters that must not go on air (everything except real listeners). */
export const WRONG_IDS: ReadonlySet<string> = new Set(ALL_LETTERS.filter((l) => l.kind !== 'real').map((l) => l.id));
