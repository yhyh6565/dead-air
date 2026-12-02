import { beforeEach, describe, expect, it } from 'vitest';
import { ACT2_LETTERS } from '../../src/data/letters';
import { CONTAM_DELAY_MS, CONTAM_GONE_MS, CONTAM_SPAN_MS, ACTS, ECHO_MAX_PER_SHIFT } from '../../src/data/timings';
import { useGame } from '../../src/state/store';
import { NOT_REAL } from '../../src/data/lookup';
import { feedKey } from '../../src/state/chatFeed';

const g = () => useGame.getState();
const wrongIds = ACT2_LETTERS.filter((l) => NOT_REAL.has(l.id)).map((l) => l.id);
const wrongId = wrongIds[0]!;
const realId = ACT2_LETTERS.find((l) => !NOT_REAL.has(l.id))!.id;
const BURST_MS = CONTAM_DELAY_MS + CONTAM_SPAN_MS + CONTAM_GONE_MS;

/** Put `id` in the slot and let the bar run out, so it airs. */
function airFromSlot(id: string) {
  useGame.setState({ inbox: [id], pending: [], queued: [] });
  g().approve(id);
  g().tick(ACTS[2].barMs);
}

beforeEach(() => {
  g().newShift();
  g().signIn();
  g().jumpTo(2, 0);
});

describe('v6 M1: contamination', () => {
  it('a wrong letter read from the slot starts Dana; dead air and real letters do not', () => {
    airFromSlot(realId);
    expect(g().contam).toEqual([]);
    useGame.setState({ inbox: [], slot: null, barLeft: 10 });
    g().tick(50); // dead air
    expect(g().contam).toEqual([]);
    airFromSlot(wrongId);
    expect(g().contam.map((c) => c.who)).toEqual(['Dana']);
  });

  it('the next wrong letter takes Theo, the one after takes nobody', () => {
    airFromSlot(wrongId);
    useGame.setState({ barLeft: ACTS[2].barMs });
    airFromSlot(wrongIds[1]!);
    useGame.setState({ barLeft: ACTS[2].barMs });
    airFromSlot(wrongIds[2]!);
    expect(g().contam.map((c) => c.who)).toEqual(['Dana', 'Theo']);
  });

  it('deactivates after the burst and freezes what was said; later lines are skipped', () => {
    airFromSlot(wrongId);
    g().tick(BURST_MS);
    expect(g().gone.Dana).toBeDefined();
    expect(g().gone.Theo).toBeUndefined();
    expect(feedKey(g())).not.toContain('C3-dana'); // Dana's Act 3 line never appears
    const shown = feedKey(g()).split('|').filter((k) => k.startsWith('B-Dana-'));
    expect(shown.length).toBeGreaterThanOrEqual(4);
  });

  it('a lock pauses the burst and the clock; release resumes them', () => {
    airFromSlot(wrongId);
    const before = { c: g().clock, e: g().contam[0]!.elapsed };
    g().beginFlood();
    g().tick(5_000);
    expect(g().clock).toBe(before.c);
    expect(g().contam[0]!.elapsed).toBe(before.e);
    g().endFlood();
    g().tick(1_000);
    expect(g().contam[0]!.elapsed).toBe(before.e + 1_000);
  });

  it('retry brings back the colleagues who were here at the start of the act', () => {
    airFromSlot(wrongId);
    g().tick(BURST_MS);
    expect(g().gone.Dana).toBeDefined();
    useGame.setState({ phase: 'ending', ending: 'missing' });
    g().retry();
    expect(g().gone.Dana).toBeUndefined();
    expect(g().contam).toEqual([]);
    expect(g().locked).toBe(false);
  });
});

describe('v6 M2 / M3 counters', () => {
  it('markRevealed stores the line; beginFlood counts and stops at the cap', () => {
    g().markRevealed('A2-x-1');
    expect(g().revealed['A2-x-1']).toBe(true);
    for (let i = 0; i < 6; i++) g().beginFlood();
    expect(g().floodCount).toBe(3);
    expect(g().locked).toBe(true);
  });

  it('echo adds a Theo line unless he is gone, and stops at the cap', () => {
    for (let i = 0; i < 6; i++) g().echo();
    expect(g().echoes).toBe(ECHO_MAX_PER_SHIFT);
    expect(g().echoLines).toBe(ECHO_MAX_PER_SHIFT);
    g().newShift();
    useGame.setState({ gone: { Theo: [] } });
    g().echo();
    expect(g().echoes).toBe(1);
    expect(g().echoLines).toBe(0);
  });

  it('a new shift clears everything', () => {
    g().beginFlood();
    g().echo();
    g().markRevealed('x');
    g().noteScrollBack();
    g().newShift();
    expect([g().floodCount, g().echoes, g().locked, g().contam.length, Object.keys(g().revealed).length, g().scrollUps]).toEqual([0, 0, false, 0, 0, 0]);
  });

  it('scrollUps counts scroll-back attempts and survives retry', () => {
    g().signIn();
    g().noteScrollBack();
    g().noteScrollBack();
    g().retry();
    expect(g().scrollUps).toBe(2);
  });
});

describe('v6 M2: the lock holds in the store', () => {
  it('approve, reject, pull back, select, sign out, noise and chat replies do nothing while locked', () => {
    useGame.setState({ inbox: [realId, wrongId], slot: null, selected: null });
    g().beginFlood();
    const before = { inbox: g().inbox, slot: g().slot, rejected: g().rejected, exposure: g().exposure };
    expect(g().approve(realId)).toBe(false);
    g().reject(wrongId);
    g().select(realId);
    g().rejectSlot();
    g().signOut();
    g().noise();
    g().answerChat(g().persona.name);
    expect({ inbox: g().inbox, slot: g().slot, rejected: g().rejected, exposure: g().exposure }).toEqual(before);
    expect(g().selected).toBeNull();
    g().endFlood();
    expect(g().approve(realId)).toBe(true);
  });
});
