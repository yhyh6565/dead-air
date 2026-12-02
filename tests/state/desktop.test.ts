import { beforeEach, describe, expect, it } from 'vitest';
import fc from 'fast-check';
import { handoffMissing, useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import { coveredWindows, LAYOUT, WINDOW_IDS, type WindowId } from '../../src/shell/layout';

const d = () => useDesktop.getState();
const game = (p: Partial<{ phase: 'public' | 'hr' | 'signin' | 'desk' | 'ending'; act: 1 | 2 | 3 | 4; clock: number }>) => useGame.setState(p);

beforeEach(() => {
  useGame.getState().newShift();
  d().resetAll();
  game({ phase: 'desk', act: 1, clock: 0 });
});

describe('W1 windows', () => {
  it('before sign-in only Mail and Browser open; after it all open', () => {
    game({ phase: 'public' });
    for (const id of ['desk', 'chat', 'notes', 'files'] as WindowId[]) expect(d().openWindow(id)).toBe(false);
    expect(d().openWindow('mail')).toBe(true);
    expect(d().openWindow('browser')).toBe(true);
    expect(d().open).toEqual(['mail', 'browser']);
    game({ phase: 'desk' });
    for (const id of WINDOW_IDS) expect(d().openWindow(id)).toBe(true);
  });

  it('z stays a permutation of open', () => {
    fc.assert(
      fc.property(fc.array(fc.tuple(fc.constantFrom('open', 'focus', 'close'), fc.constantFrom(...WINDOW_IDS)), { maxLength: 30 }), (ops) => {
        d().resetAll();
        for (const [op, id] of ops) {
          if (op === 'open') d().openWindow(id);
          else if (op === 'focus') d().focusWindow(id);
          else d().closeWindow(id, 0);
          expect([...d().z].sort()).toEqual([...d().open].sort());
        }
      }),
    );
  });

  it('Desk never closes; Chat refuses from 1986', () => {
    d().openWindow('desk');
    d().openWindow('chat');
    expect(d().closeWindow('desk', 0)).toBe(false);
    expect(d().refused?.id).toBe('desk');
    expect(d().closeWindow('chat', 1)).toBe(true);
    d().openWindow('chat');
    expect(d().closeWindow('chat', 2)).toBe(false);
    expect(d().open).toContain('chat');
  });

  it('a window fully inside a higher one is covered', () => {
    const open: WindowId[] = ['desk', 'chat', 'browser'];
    const layout = { ...LAYOUT.shift, browser: { x: 0, y: 0, w: 100, h: 100 } };
    expect(coveredWindows(open, ['desk', 'chat', 'browser'], layout).sort()).toEqual(['chat', 'desk']);
    expect(coveredWindows(open, ['browser', 'desk', 'chat'], layout)).toEqual([]);
    // In the real layout the Browser overlaps the Desk but does not hide it.
    expect(coveredWindows(open, ['desk', 'chat', 'browser'], LAYOUT.shift)).toEqual([]);
  });
});

describe('H1 R.\'s file', () => {
  const setup = () => {
    d().deliverNote('nd06', { silent: true });
    d().openWindow('chat');
  };
  it('missing rules per open', () => {
    expect(handoffMissing(1)).toEqual([]);
    expect(handoffMissing(2)).toEqual(['R7']);
    expect(handoffMissing(3)).toEqual(['R7', 'R4']);
    expect(handoffMissing(9)).toEqual(['R7', 'R4']);
  });

  it('three opens and three closes delete the file into the Trash, empty; later opens do not count', () => {
    setup();
    for (let i = 1; i <= 3; i++) {
      expect(d().openNote('nd06', i * 1000)).toBe(true);
      expect(d().handoff.opens).toBe(i);
      expect(d().closeWindow('notes', 0)).toBe(true);
      expect(d().handoff.closes).toBe(i);
    }
    expect(d().handoff.gone).toBe(true);
    expect(d().notes.nd06).toMatchObject({ place: 'trash', empty: true });
    expect(d().banners.at(-1)?.text).toBe('handoff-notes.txt moved to Trash.');
    expect(d().openNote('nd06', 10_000)).toBe(true);
    expect(d().handoff.opens).toBe(3);
    d().closeWindow('notes', 0);
    expect(d().handoff.closes).toBe(3);
  });

  it('a second press while the page is shown, or within 300 ms, does not count', () => {
    setup();
    d().openNote('nd06', 1000);
    d().openNote('nd06', 5000);
    expect(d().handoff.opens).toBe(1);
    d().closeWindow('notes', 0);
    d().openNote('nd06', 5100);
    d().closeWindow('notes', 0);
    d().openNote('nd06', 5200);
    expect(d().handoff.opens).toBe(2);
  });

  it('another file is refused while R.\'s page is shown, and allowed after the window closes', () => {
    setup();
    d().deliverNote('nd02', { silent: true });
    d().openNote('nd06', 1000);
    expect(d().openNote('nd02', 2000)).toBe(false);
    expect(d().refused?.id).toBe('notes');
    expect(d().noteOpen).toBe('nd06');
    d().closeWindow('notes', 0);
    expect(d().openNote('nd02', 3000)).toBe(true);
    expect(d().noteOpen).toBe('nd02');
    d().closeWindow('notes', 0);
    expect(d().handoff.closes).toBe(1); // closing another file is not a close of R.'s
  });

  it('opening a note that has not arrived does nothing', () => {
    expect(d().openNote('nd03')).toBe(false);
  });
});

describe('B notes and banners', () => {
  it('B1: deliverNote delivers once, with one banner', () => {
    d().deliverNote('nd02');
    d().deliverNote('nd02');
    expect(d().banners).toHaveLength(1);
    expect(d().notes.nd02).toMatchObject({ place: 'downloads', seen: false });
  });

  it('silent delivery records the note without a banner', () => {
    d().deliverNote('nd03', { silent: true });
    expect(d().notes.nd03).toBeDefined();
    expect(d().banners).toEqual([]);
  });

  it('B2: from Act 3 only Directory banners show', () => {
    game({ act: 3 });
    d().deliverNote('nd04');
    expect(d().banners).toEqual([]);
    expect(d().notes.nd04).toBeDefined();
    d().pushBanner({ app: 'Directory', text: 'PR-02 is no longer active.', target: 'browser', page: 'team' });
    expect(d().banners).toHaveLength(1);
  });

  it('B3: the queue holds three; dismiss shifts it', () => {
    for (let i = 0; i < 5; i++) d().pushBanner({ app: 'Files', text: `f${i}`, target: 'files' });
    expect(d().banners.map((b) => b.text)).toEqual(['f0', 'f1', 'f2']);
    d().dismissBanner();
    expect(d().banners.map((b) => b.text)).toEqual(['f1', 'f2']);
  });

  it('a banner that opens a note points to Files while R.\'s page is shown', () => {
    d().deliverNote('nd06', { silent: true });
    d().deliverNote('nd02', { silent: true });
    d().openWindow('chat');
    d().openNote('nd06', 1000);
    d().pushBanner({ app: 'Files', text: 'x', target: 'notes', note: 'nd02' });
    expect(d().banners[0]).toMatchObject({ target: 'files', folder: 'downloads' });
    expect(d().banners[0]!.note).toBeUndefined();
  });

  it('retry keeps notes and the handoff counter and clears banners; a new shift clears everything', () => {
    d().deliverNote('nd02');
    d().openWindow('chat');
    d().resetForShift();
    expect(d().banners).toEqual([]);
    expect(d().notes.nd02).toBeDefined();
    expect(d().open).toContain('chat');
    d().resetAll();
    expect(d().notes).toEqual({});
    expect(d().open).toEqual([]);
  });
});
