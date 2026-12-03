// Archive transcripts and ending text. Stub shapes; the copywriter fills the text (T11).
// Slots: {name}, {cat}, {desk} (e.g. ND-07).
export interface TranscriptLine {
  at: string; // '03:58'
  text: string;
}

export interface Transcript {
  date: string; // '14 Nov'
  title: string;
  lines: TranscriptLine[];
}

export const ARCHIVE: Transcript[] = [
  {
    date: '9 Nov',
    title: 'The overnight show',
    lines: [
      { at: '01:00', text: 'Opening music. Host: "Good evening. Or good morning, depending on you."' },
      { at: '02:00', text: 'Weather: clear, 4 degrees, light wind from the north.' },
      { at: '02:35', text: 'Song: "Harbour Lights". Dedicated to the night porters.' },
      { at: '03:20', text: 'Letter read: a baker in Eastfield writes about the piano song.' },
      { at: '03:58', text: 'Letter from the desk: "Good morning, Sara."' },
    ],
  },
  {
    date: '16 Nov',
    title: 'The overnight show',
    lines: [
      { at: '01:00', text: 'Opening music. Host: "Quiet one tonight. Stay with us."' },
      { at: '02:00', text: 'Weather: fog on the river, clearing by dawn.' },
      { at: '02:50', text: 'Letter read: a listener asks for the song with the clarinet.' },
      { at: '03:51', text: 'Letter read: a listener asks if anyone is still up. Host: "Yes."' },
      { at: '04:40', text: 'Host: "Thank you, ND-04. That is the last one I need."' },
    ],
  },
  {
    date: '23 Nov',
    title: 'The overnight show',
    lines: [
      { at: '01:00', text: 'Opening music. Host: "Welcome back to the overnight show."' },
      { at: '02:00', text: 'Weather: cloud, 6 degrees, rain after four.' },
      { at: '02:14', text: 'Desk microphone open for eleven seconds.' },
      { at: '03:12', text: 'Letter read: a listener on the early paper round writes about a fox.' },
      { at: '04:44', text: 'Closing music.' },
      { at: '04:45', text: 'Sign-out: none.' },
    ],
  },
];

export interface EndingCopy {
  missing: { staffStatus: string; continueLabel: string }; // continueLabel e.g. '{desk} sign in'
  home: { lines: string[]; newShiftLabel: string };
  /** `late` is added to tonight's transcript some time after the page appears. */
  deadair: { transcript: Transcript; late: TranscriptLine; newShiftLabel: string };
}

export const ENDINGS: EndingCopy = {
  missing: { staffStatus: 'Missing', continueLabel: '{desk} sign in' },
  home: {
    lines: ["Thanks for your letter, {name}. We'll read it tomorrow night. Tell {cat} goodnight."],
    newShiftLabel: 'Start a new shift',
  },
  deadair: {
    transcript: {
      date: 'Tonight',
      title: 'The overnight show',
      lines: [
        { at: '04:44', text: '[dead air]' },
        { at: '04:45', text: '[listener count: 1]' },
      ],
    },
    late: { at: '04:46', text: 'Letter from the desk: "Good morning, {name}."' },
    newShiftLabel: 'Start a new shift',
  },
};
