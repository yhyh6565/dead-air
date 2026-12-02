// The one file that watches useGame and useDesktop. It reacts to phase, desk code and the shift signals,
// at most once per animation frame and never while the desk is locked. useGame never imports useDesktop.
import { burstGone } from './rules';
import { COLLEAGUE_STAFF } from '../data/contamination';
import { useGame } from './store';
import { useDesktop } from './desktop';
import { notesDue, type NoteSignals } from './notes';
import type { BrowserPage, NoteId } from './desktopTypes';
import type { Phase } from './types';

export const NOTE_ND06_DELAY_MS = 1200;
/** After an ending shows, the desktop is left with the Browser alone. */
export const ENDING_SILENCE_MS = 2500;

const raf: (cb: () => void) => unknown = typeof requestAnimationFrame === 'function' ? (cb) => requestAnimationFrame(cb) : (cb) => setTimeout(cb, 16);
const unraf = (h: unknown) => (typeof requestAnimationFrame === 'function' ? cancelAnimationFrame(h as number) : clearTimeout(h as ReturnType<typeof setTimeout>));

function pageFor(phase: Phase, ending: ReturnType<typeof useGame.getState>['ending']): BrowserPage {
  switch (phase) {
    case 'hr': return 'hr';
    case 'signin': return 'signin';
    case 'ending': return ending === 'missing' ? 'team' : ending === 'home' ? 'send' : ending === 'deadair' ? 'archive' : 'home';
    default: return 'home'; // public, desk
  }
}

export function signalsOf(g: ReturnType<typeof useGame.getState>): NoteSignals {
  return {
    phase: g.phase,
    clock: g.clock,
    exposure: g.exposure,
    deskCode: g.deskCode,
    deadAir: g.log.deadAirCount,
    loud: g.log.noiseEvents,
    echo: g.echoes,
    flood: g.floodCount,
    wrongAired: g.contam.length,
    scrollUp: g.scrollUps,
  };
}

export function startDesktopBridge(): () => void {
  let prevPhase: Phase = 'public';
  let prevCode = useGame.getState().deskCode;
  let prevEnding = useGame.getState().ending;
  // Directory banners already shown this shift (a colleague deactivated). Kept across retry.
  const announced = new Set<string>();
  // Scene B: the second Browser window opens once per shift when exposure rises to 3 during play.
  let prevExposure = useGame.getState().exposure;
  let sceneBDone = false;
  let frame: unknown = null;
  let nd06Timer: ReturnType<typeof setTimeout> | null = null;
  let endTimer: ReturnType<typeof setTimeout> | null = null;

  const clearTimers = () => {
    if (nd06Timer) clearTimeout(nd06Timer);
    if (endTimer) clearTimeout(endTimer);
    nd06Timer = endTimer = null;
  };

  const deliverDue = (silent: boolean) => {
    const dsk = useDesktop.getState();
    const due = notesDue(signalsOf(useGame.getState()), new Set(Object.keys(dsk.notes) as NoteId[]));
    for (const id of due) useDesktop.getState().deliverNote(id, { silent });
  };

  const run = () => {
    frame = null;
    const g = useGame.getState();
    if (g.locked) return;
    const d = useDesktop.getState();
    const phase = g.phase;

    if (g.deskCode > prevCode) {
      d.resetForShift();
      sceneBDone = false;
    }
    prevCode = g.deskCode;

    if (phase !== prevPhase) {
      const from = prevPhase;
      prevPhase = phase;
      prevExposure = g.exposure; // a jump or a sign-in is never a rise
      clearTimers();
      useDesktop.getState().setPage(pageFor(phase, g.ending));
      if (phase === 'public' && from === 'ending') {
        sceneBDone = false;
        useDesktop.getState().resetAll();
      } else if (phase === 'desk') {
        const jumped = g.act > 1;
        const dd = useDesktop.getState();
        dd.closeWindow('mail', 0);
        dd.closeWindow('browser', 0);
        dd.openWindow('desk');
        dd.openWindow('chat');
        dd.focusWindow('desk');
        nd06Timer = setTimeout(() => {
          nd06Timer = null;
          useDesktop.getState().deliverNote('nd06', { silent: jumped });
        }, NOTE_ND06_DELAY_MS);
        deliverDue(jumped); // jumps: notes already due are present with badges and no banner
      } else if (phase === 'ending') {
        endTimer = setTimeout(() => {
          endTimer = null;
          // Set directly: closeWindow refuses Desk, and closing Notes here must not count against R.'s file.
          useDesktop.getState().openWindow('browser');
          useDesktop.setState({ open: ['browser'], z: ['browser'], noteOpen: null });
        }, ENDING_SILENCE_MS);
      }
    }
    if (phase === 'ending' && g.ending !== prevEnding) useDesktop.getState().setPage(pageFor(phase, g.ending));
    prevEnding = g.ending;
    if (phase === 'desk') {
      if (!sceneBDone && prevExposure >= 1 && prevExposure < 3 && g.exposure >= 3) {
        sceneBDone = true;
        useDesktop.getState().openWindow('browser2');
      }
      deliverDue(false);
      if (g.contam.length === 0) announced.clear();
      for (const c of g.contam) {
        if (announced.has(c.who) || !burstGone(c.elapsed)) continue;
        announced.add(c.who);
        useDesktop.getState().pushBanner({ app: 'Directory', text: `${COLLEAGUE_STAFF[c.who].code} is no longer active.`, target: 'browser', page: 'team' });
      }
    }
    prevExposure = g.exposure;
  };

  const schedule = () => {
    if (frame === null) frame = raf(run);
  };
  const unsub = useGame.subscribe(schedule);
  schedule();

  return () => {
    unsub();
    clearTimers();
    if (frame !== null) unraf(frame);
    frame = null;
  };
}
