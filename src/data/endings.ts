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

export const ARCHIVE: Transcript[] = [];

export interface EndingCopy {
  missing: { staffStatus: string; continueLabel: string }; // continueLabel e.g. '{desk} sign in'
  home: { lines: string[]; newShiftLabel: string };
  deadair: { transcript: Transcript; newShiftLabel: string };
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
    newShiftLabel: 'Start a new shift',
  },
};
