// UI labels only. In-world text lives in src/data/.
export const ENDING_LABELS = {
  onAir: 'ON AIR',
  letterRegion: 'Letter on air',
  windowAlt: 'A window at night. A lamp is lit and a grey cat sits in the window.',
} as const;

/** ms per revealed letter line. */
export const LINE_MS = 1500;
/** ms of quiet before the Home and Dead Air pages (design: 2.5 s). */
export const SILENCE_MS = 2500;
/** ms after the Dead Air archive appears before the last line is added to tonight's transcript. */
export const LATE_LINE_MS = 12_000;
