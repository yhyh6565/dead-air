// Content lint (T06). Enforces the content rules in .kiro/specs/desk/requirements.md R12-R16
// and the fourth-wall rules in .kiro/steering/copy.md. Runs in `npm test` and in the content-lint hook.
import { describe, expect, it } from 'vitest';
import { ALL_LETTERS } from '../../src/data/letters';
import { LADDER } from '../../src/data/ladder';
import { HANDOFF } from '../../src/data/handoff';
import { STAFF } from '../../src/data/staff';
import { PERSONA_FIELDS } from '../../src/data/persona';
import { SITE } from '../../src/data/site';
import { ARCHIVE, ENDINGS } from '../../src/data/endings';
import { COLLEAGUE_STAFF, CONTAMINATION, ECHO_LINES } from '../../src/data/contamination';
import type { Letter } from '../../src/data/types';
import { ACTS, READ_MS } from '../../src/data/timings';
import { arrivalMs, barEnds, bySentTime, sentMin } from '../../src/state/schedule';

// ALL_LETTERS is the single list every act must be added to.
const LETTERS: Letter[] = ALL_LETTERS;

const STAFF_WORDS = /\b(station|desk|staff|night desk)\b/i;
const BANNED = /\b(player|level|game|retry|click|save|exposure|quota|segment|act)\b/i;
const NAME_SLOT = /\{name\}/;

const letterStrings = (l: Letter) => [l.sender, l.sentFrom, ...l.lines.flatMap((x) => [x.text, x.hidden ?? ''])];

/** All string values (not keys) inside a value. */
function stringsOf(v: unknown): string[] {
  if (typeof v === 'string') return [v];
  if (Array.isArray(v)) return v.flatMap(stringsOf);
  if (v && typeof v === 'object') return Object.values(v).flatMap(stringsOf);
  return [];
}

const minutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};

describe('letters: shape', () => {
  it('has unique ids that match their act', () => {
    const ids = LETTERS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const l of LETTERS) expect(l.id, l.id).toMatch(new RegExp(`^A${l.act}-[a-z0-9-]+$`));
  });

  it('uses HH:MM sent times', () => {
    for (const l of LETTERS) expect(l.sentAt, l.id).toMatch(/^([01]\d|2[0-3]):[0-5]\d$/);
  });

  it('has at most one hidden line per letter', () => {
    for (const l of LETTERS) expect(l.lines.filter((x) => x.hidden).length, l.id).toBeLessThanOrEqual(1);
  });

  it('gives every wrong letter a reason and no real letter one', () => {
    for (const l of LETTERS) {
      if (l.kind === 'real') expect(l.rules, l.id).toEqual([]);
      if (l.kind === 'wrong') expect(l.rules.length, l.id).toBeGreaterThan(0);
    }
  });

  it('has five Act 1 letters with exactly one wrong', () => {
    const a1 = LETTERS.filter((l) => l.act === 1);
    expect(a1).toHaveLength(5);
    expect(a1.filter((l) => l.kind !== 'real')).toHaveLength(1);
  });
});

describe('letters: fairness rules (desk R12-R16)', () => {
  it('R12: real letters never mention the station, desk or staff, and never come from Hale St', () => {
    for (const l of LETTERS.filter((x) => x.kind === 'real')) {
      for (const s of letterStrings(l)) expect(s, `${l.id}: "${s}"`).not.toMatch(STAFF_WORDS);
      expect(l.sentFrom, l.id).not.toMatch(/hale/i);
    }
  });

  it('R13: ladder lines L0-L4 mention the station or the desk', () => {
    for (const l of LADDER.filter((x) => x.level < 5)) expect(l.text, `L${l.level}`).toMatch(/\b(station|desk)\b/i);
  });

  const onAir = LETTERS.filter((l) => l.act === 2 || l.act === 3);

  it('R14: in 03:00-03:33 at least one in three letters is real and sent outside the window', () => {
    const arriving = LETTERS.filter((l) => l.act === 3);
    if (arriving.length === 0) return; // Act 3 content not written yet
    const inWindow = (l: Letter) => minutes(l.sentAt) >= 180 && minutes(l.sentAt) <= 213;
    const realOutside = arriving.filter((l) => l.kind === 'real' && !inWindow(l));
    expect(realOutside.length * 3).toBeGreaterThanOrEqual(arriving.length);
  });

  it('R15: exactly one duplicate, once Act 3 exists', () => {
    if (!LETTERS.some((l) => l.act === 3)) return;
    expect(LETTERS.filter((l) => l.kind === 'duplicate')).toHaveLength(1);
  });

  it('R16: no three wrong letters in a row on air (in arrival order)', () => {
    for (const act of [2, 3] as const) {
      let run = 0;
      for (const l of bySentTime(onAir.filter((x) => x.act === act))) {
        run = l.kind === 'real' ? 0 : run + 1;
        expect(run, l.id).toBeLessThanOrEqual(2);
      }
    }
  });

  // M1 (Day 2 playtest): a careful run lost because the inbox ran out of real letters.
  // Before every bar end, a careful player must have had at least one more real letter,
  // arrived at least READ_MS earlier, than the bars so far. Otherwise dead air is forced.
  it('fair supply: enough real letters arrive in time for every bar in Acts 2-3', () => {
    for (const act of [2, 3] as const) {
      const real = LETTERS.filter((l) => l.act === act && l.kind === 'real')
        .map((l) => arrivalMs(l.sentAt, act))
        .sort((a, b) => a - b);
      barEnds(act).forEach((end, i) => {
        const ready = real.filter((t) => t <= end - READ_MS).length;
        expect(ready, `Act ${act}: bar ${i + 1} at ${end / 1000}s needs ${i + 1} real letters ready, has ${ready}`)
          .toBeGreaterThanOrEqual(i + 1);
      });
    }
  });

  it('every on-air letter is sent within its act window (no letter from the future)', () => {
    for (const l of onAir) {
      const a = ACTS[l.act as 2 | 3];
      expect(sentMin(l.sentAt), `${l.id} sent ${l.sentAt}`).toBeLessThan(a.endMin);
    }
  });
});

describe('hidden lines decide letters', () => {
  const onAirLetters = LETTERS.filter((l) => l.act === 2 || l.act === 3);
  const visible = (l: Letter) => l.lines.map((x) => x.text).join(' ');
  const hiddenOf = (l: Letter) => l.lines.map((x) => x.hidden ?? '').join(' ');

  it('at least 4 wrong letters look innocent until the hidden line is read', () => {
    const picked = onAirLetters.filter((l) => l.kind !== 'real' && !STAFF_WORDS.test(visible(l)) && STAFF_WORDS.test(hiddenOf(l)));
    expect(picked.length).toBeGreaterThanOrEqual(4);
    expect(picked.some((l) => l.act === 2) && picked.some((l) => l.act === 3)).toBe(true);
  });

  it('at least 2 real letters carry an unsettling hidden line that never names the station, desk or staff', () => {
    const real = onAirLetters.filter((l) => l.kind === 'real' && hiddenOf(l) && !STAFF_WORDS.test(hiddenOf(l)));
    expect(real.length).toBeGreaterThanOrEqual(2);
  });
});

describe('fourth wall (copy.md)', () => {
  const sources: [string, unknown][] = [
    ['letters', LETTERS],
    ['ladder', LADDER.map((l) => ({ sender: l.sender, sentFrom: l.sentFrom, text: l.text }))],
    ['handoff', HANDOFF],
    ['staff', STAFF],
    ['persona', PERSONA_FIELDS.map((f) => ({ label: f.label, value: f.value }))],
    ['site', SITE],
    ['archive', ARCHIVE],
    ['endings', ENDINGS],
    ['contamination', CONTAMINATION],
    ['colleague staff', COLLEAGUE_STAFF],
    ['echo lines', ECHO_LINES],
  ];

  it('never uses banned in-world words', () => {
    for (const [name, v] of sources) {
      for (const s of stringsOf(v)) expect(s, `${name}: "${s}"`).not.toMatch(BANNED);
    }
  });

  it('v6 chat text has no exclamation marks and no {name}', () => {
    for (const s of stringsOf([CONTAMINATION, ECHO_LINES])) {
      expect(s, s).not.toContain('!');
      expect(s, s).not.toMatch(NAME_SLOT);
    }
  });

  it('uses {name} only in L5 and the final letter', () => {
    for (const l of LETTERS.filter((x) => x.kind !== 'final')) {
      for (const s of letterStrings(l)) expect(s, l.id).not.toMatch(NAME_SLOT);
    }
    for (const l of LADDER.filter((x) => x.level < 5)) expect(l.text, `L${l.level}`).not.toMatch(NAME_SLOT);
    for (const s of stringsOf([HANDOFF, STAFF, SITE, ARCHIVE])) expect(s).not.toMatch(NAME_SLOT);
  });
});
