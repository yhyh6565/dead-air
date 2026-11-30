// UI labels only. In-world text lives in src/data/.
export const ENDING_LABELS = {
  onAir: 'ON AIR',
  letterRegion: 'Letter on air',
  staffName: 'Name',
  staffCode: 'Code',
  staffStatus: 'Status',
  onShift: 'On shift',
} as const;

/** ms per revealed letter line. */
export const LINE_MS = 1500;
/** ms of quiet before the Home and Dead Air pages. */
export const SILENCE_MS = 2000;
