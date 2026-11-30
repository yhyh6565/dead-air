// Content lint (T06). Enforces the content rules in .kiro/specs/desk/requirements.md R12-R16
// and the fourth-wall rules in .kiro/steering/copy.md. Runs in `npm test` and in the content-lint hook.
import { describe, expect, it } from 'vitest';
import * as letterModule from '../../src/data/letters';
import { LADDER } from '../../src/data/ladder';
import { HANDOFF } from '../../src/data/handoff';
import { STAFF } from '../../src/data/staff';
import { PERSONA_FIELDS } from '../../src/data/persona';
import type { Letter } from '../../src/data/types';

const isLetter = (x: unknown): x is Letter =>
  typeof x === 'object' && x !== null && 'lines' in x && 'sentFrom' in x;

// Every exported array in letters.ts counts, so new acts are checked without editing this file.
const LETTERS: Letter[] = Object.values(letterModule)
  .filter(Array.isArray)
  .flat()
  .filter(isLetter);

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

  it('R16: no three wrong letters in a row on air', () => {
    let run = 0;
    for (const l of onAir) {
      run = l.kind === 'real' ? 0 : run + 1;
      expect(run, l.id).toBeLessThanOrEqual(2);
    }
  });
});

describe('fourth wall (copy.md)', () => {
  const sources: [string, unknown][] = [
    ['letters', LETTERS],
    ['ladder', LADDER.map((l) => ({ sender: l.sender, sentFrom: l.sentFrom, text: l.text }))],
    ['handoff', HANDOFF],
    ['staff', STAFF],
    ['persona', PERSONA_FIELDS.map((f) => ({ label: f.label, value: f.value }))],
  ];

  it('never uses banned in-world words', () => {
    for (const [name, v] of sources) {
      for (const s of stringsOf(v)) expect(s, `${name}: "${s}"`).not.toMatch(BANNED);
    }
  });

  it('uses {name} only in L5 and the final letter', () => {
    for (const l of LETTERS.filter((x) => x.kind !== 'final')) {
      for (const s of letterStrings(l)) expect(s, l.id).not.toMatch(NAME_SLOT);
    }
    for (const l of LADDER.filter((x) => x.level < 5)) expect(l.text, `L${l.level}`).not.toMatch(NAME_SLOT);
    for (const s of stringsOf([HANDOFF, STAFF])) expect(s).not.toMatch(NAME_SLOT);
  });
});
