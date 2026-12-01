// v6 M1/M3 content. Hand-written; no generator. Voice: docs/research/contaminated-voice.md and copy.md.
export type Colleague = 'Dana' | 'Theo';
export const COLLEAGUES: readonly Colleague[] = ['Dana', 'Theo'];

export interface Contamination {
  /** Burst lines, 4-6. The last one is always `normal`, intact. */
  burst: string[];
  normal: string;
  /** An earlier scripted line that is replaced by words they never wrote once they are deactivated. */
  replaces: { lineId: string; text: string };
}

const DANA_NORMAL = "Slot's empty. Need one more, please.";
const THEO_NORMAL = 'Carrier is steady. Nothing to report.';

export const CONTAMINATION: Record<Colleague, Contamination> = {
  Dana: {
    normal: DANA_NORMAL,
    burst: [
      `${DANA_NORMAL} Slot'sempty needonemore pleaseplease youputitonair youputitonairyoudid`,
      'whyyouletitin whydidyouletitin pleeeease youdidthis',
      `${DANA_NORMAL} hahahahaaa helpme helpmeitsintheslot`,
      'iwasaperson wasiaperson whatsaperson personperson haaaahaha',
      `${DANA_NORMAL}`,
    ],
    replaces: { lineId: 'C1-dana-slot', text: "Come home when you're done." },
  },
  Theo: {
    normal: THEO_NORMAL,
    burst: [
      `${THEO_NORMAL} Carrieris steady steadysteady youputitonair`,
      'itsonthemeter itsonthemeter youletitin yousawthemeter haaaaa',
      `${THEO_NORMAL} hahahahaaa helpme itsinthewires iwasaperson`,
      'personperson whatsaperson thedeskdidthis thedeskletitin pleeease',
      'nohonestly nothingtoreport nothingtoreport haaaahaha',
      THEO_NORMAL,
    ],
    replaces: { lineId: 'C1-theo-signal', text: '{cat} is waiting by the door.' },
  },
};

/** Staff tab rows for colleagues who have been deactivated. */
export const COLLEAGUE_STAFF: Record<Colleague, { code: string; name: string; log: { at: string; text: string }[] }> = {
  Dana: { code: 'PR-02', name: 'D.', log: [{ at: '02:41', text: 'Slot filled.' }, { at: '02:42', text: 'Chat: 5 messages.' }, { at: '02:43', text: 'Sign-out: none.' }] },
  Theo: { code: 'EN-01', name: 'T.', log: [{ at: '03:02', text: 'Carrier check: ok.' }, { at: '03:03', text: 'Chat: 6 messages.' }, { at: '03:04', text: 'Sign-out: none.' }] },
};

/** M3: Theo's one line per replayed spell, in order. */
export const ECHO_LINES: string[] = [
  'Odd. I just heard you again. Seven seconds late.',
  'That was you, wasn\'t it. On the carrier.',
  'The desk mic is on the air. It has been on the air.',
];
