// The desktop store: windows, stacking, banners, predecessor-note records and the state of R.'s file.
// It reads useGame (phase, act, clock) and never writes to it. useGame never imports this file.
// The bridge (desktopBridge.ts) is the only place that watches both.
import { create } from 'zustand';
import { NOTE_BY_ID } from '../data/notes';
import { useGame } from './store';
import type { Banner, DesktopState, NoteId, RoomId } from './desktopTypes';
import type { WindowId } from '../shell/layout';

export const HANDOFF_FADE = ['R7', 'R4'] as const;
/** Rule ids missing on the given open count (1 = first open, nothing missing). */
export const handoffMissing = (opens: number): string[] => HANDOFF_FADE.slice(0, Math.max(0, opens - 1)) as unknown as string[];

export const HANDOFF_CLOSES = 3;
export const BANNER_QUEUE_MAX = 3;
/** Opening R.'s file twice within this many ms counts once (a card and a banner pressed together). */
export const OPEN_DEBOUNCE_MS = 300;
/** From this act on, only Directory banners show (notes and file moves give a badge only). */
export const QUIET_FROM_ACT = 3;

const PRE: ReadonlySet<WindowId> = new Set(['mail', 'browser']);
let bannerSeq = 0;
let lastHandoffOpenAt = -Infinity;

function allowed(id: WindowId): boolean {
  const phase = useGame.getState().phase;
  if (phase === 'desk') return true;
  return PRE.has(id); // public, hr, signin, ending: only Mail and Browser
}

const initial = () => ({
  open: [] as WindowId[],
  z: [] as WindowId[],
  refused: null as DesktopState['refused'],
  folder: 'downloads' as DesktopState['folder'],
  page: 'home' as DesktopState['page'],
  noteOpen: null as NoteId | null,
  notes: {} as DesktopState['notes'],
  handoff: { opens: 0, closes: 0, gone: false },
  banners: [] as Banner[],
  chatRoom: 'night-desk' as RoomId,
  chatRead: {} as DesktopState['chatRead'],
  dark4b: 'idle' as DesktopState['dark4b'],
});

export const useDesktop = create<DesktopState>()((set, get) => ({
  ...initial(),

  openWindow: (id) => {
    if (!allowed(id)) return false;
    set((d) => ({
      open: d.open.includes(id) ? d.open : [...d.open, id],
      z: [...d.z.filter((x) => x !== id), id],
    }));
    return true;
  },

  focusWindow: (id) => {
    if (!get().open.includes(id)) return;
    set((d) => ({ z: [...d.z.filter((x) => x !== id), id] }));
  },

  closeWindow: (id, era) => {
    const d = get();
    if (id === 'desk' || (id === 'chat' && era >= 2)) {
      set({ refused: { id, at: performance.now() } });
      return false;
    }
    if (!d.open.includes(id)) return true;
    let handoff = d.handoff;
    let notes = d.notes;
    let gone = false;
    if (id === 'notes' && d.noteOpen === 'nd06' && !d.handoff.gone) {
      handoff = { ...d.handoff, closes: d.handoff.closes + 1 };
      if (handoff.closes >= HANDOFF_CLOSES) {
        gone = true;
        handoff = { ...handoff, gone: true };
        const rec = d.notes.nd06;
        if (rec) notes = { ...d.notes, nd06: { ...rec, place: 'trash', empty: true } };
      }
    }
    set({
      open: d.open.filter((x) => x !== id),
      z: d.z.filter((x) => x !== id),
      noteOpen: id === 'notes' ? null : d.noteOpen,
      handoff,
      notes,
    });
    if (gone) get().pushBanner({ app: 'Trash', text: 'handoff-notes.txt moved to Trash.', target: 'files', folder: 'trash' });
    return true;
  },

  setFolder: (folder) => set({ folder }),
  setPage: (page) => set({ page }),
  setChatRoom: (chatRoom) => set({ chatRoom }),
  markChatRead: (r, n) => set((d) => (d.chatRead[r] === n ? d : { chatRead: { ...d.chatRead, [r]: n } })),

  openNote: (id, now = performance.now()) => {
    const d = get();
    if (useGame.getState().phase !== 'desk') return false;
    const rec = d.notes[id];
    if (!rec) return false;
    const shown = d.open.includes('notes') && d.noteOpen;
    if (shown === 'nd06' && id !== 'nd06') {
      set({ refused: { id: 'notes', at: now } });
      return false;
    }
    let handoff = d.handoff;
    if (id === 'nd06' && shown !== 'nd06' && !d.handoff.gone && now - lastHandoffOpenAt >= OPEN_DEBOUNCE_MS) {
      handoff = { ...d.handoff, opens: d.handoff.opens + 1 };
      lastHandoffOpenAt = now;
    }
    set({ handoff, noteOpen: id, notes: { ...d.notes, [id]: { ...rec, seen: true } } });
    get().openWindow('notes');
    return true;
  },

  deliverNote: (id, opts) => {
    if (get().notes[id]) return;
    const meta = NOTE_BY_ID[id];
    set((d) => ({ notes: { ...d.notes, [id]: { at: useGame.getState().clock, place: meta.place, seen: false } } }));
    if (!opts?.silent && meta.banner) get().pushBanner(meta.banner);
  },

  pushBanner: (b) => {
    const d = get();
    if (useGame.getState().act >= QUIET_FROM_ACT && b.app !== 'Directory') return;
    if (d.banners.length >= BANNER_QUEUE_MAX) return;
    let banner = b;
    if (b.note && d.noteOpen === 'nd06' && d.open.includes('notes')) {
      banner = { ...b, target: 'files', folder: d.notes[b.note]?.place === 'trash' ? 'trash' : 'downloads', note: undefined };
    }
    set({ banners: [...d.banners, { ...banner, id: `b${++bannerSeq}` }] });
  },

  darken4B: () => set((d) => (d.dark4b === 'idle' ? { dark4b: 'dark' } : d)),
  relight4B: () => set((d) => (d.dark4b === 'dark' ? { dark4b: 'done' } : d)),

  dismissBanner: () => set((d) => ({ banners: d.banners.slice(1) })),

  // Files from R. and K. stay (their notes stay); every other room starts over with the feed.
  resetForShift: () => set((d) => ({ banners: [], refused: null, chatRoom: 'night-desk', chatRead: { R: d.chatRead.R, K: d.chatRead.K } })),

  resetAll: () => {
    lastHandoffOpenAt = -Infinity;
    set(initial());
  },
}));
