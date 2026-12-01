// Era decay (design v7): every exposure pushes the desk one era back and it never comes forward.
// 0 = 2026 relaunch, 1 = 1998, 2 = 1986 terminal, 3 = 1974 (red, broken). Exposure 5 ends the shift.
export type Era = 0 | 1 | 2 | 3;

export const ERA_YEARS: Record<Era, number> = { 0: 2026, 1: 1998, 2: 1986, 3: 1974 };

export const eraFor = (exposure: number): Era => (exposure <= 0 ? 0 : exposure >= 3 ? 3 : (exposure as 1 | 2));

/** How long the break between two eras plays, in ms. */
export const ERA_GLITCH_MS = 650;
