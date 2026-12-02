import { useEffect } from 'react';
import { useGame } from '../state/store';
import { echoPlan, isLoud } from '../state/rules';
import type { VuSample } from '../state/types';
import { CLICKS_RED_PER_S, ECHO_MAX_EVENTS, ECHO_MAX_PER_SHIFT, ECHO_PULSE_MS, ECHO_REDUCED_HOLD_MS, NOISE_AMBER_LEAD_MS, NOISE_RED_MS, POINTER_RED_PX_PER_S } from '../data/timings';

// shortcut: wheel and key limits are not in timings.ts or the design; tune after playtest.
const WHEEL_RED_PX_PER_S = 4_000;
const KEYS_RED_PER_S = 8;
const POINTER_WINDOW_MS = 200; // pointer speed = distance over this window
const RATE_WINDOW_MS = 1_000;
const KEEP_MS = NOISE_RED_MS + 1_000;
const AMBER_AFTER_MS = NOISE_RED_MS - NOISE_AMBER_LEAD_MS;

const reducedNow = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isRed = (v: VuSample) =>
  v.pointerPxPerS > POINTER_RED_PX_PER_S || v.clicksPerS > CLICKS_RED_PER_S || !!v.scrollFast || !!v.typingFast;

/**
 * Desk microphone. Mount once. Writes --noise (0..1) and data-vu (green|amber|red) on <html>.
 * Calls store.noise() once per loud spell; a new spell needs green first. No React state per event.
 */
export function useNoise(): void {
  useEffect(() => {
    const root = document.documentElement;
    let stop: (() => void) | null = null;

    const start = () => {
      let frame = 0;
      let lastX = NaN;
      let lastY = NaN;
      let inSpell = false;
      let lastLevel = '';
      const moves: { t: number; d: number }[] = [];
      const clicks: number[] = [];
      const keys: number[] = [];
      const wheels: { t: number; d: number }[] = [];
      const samples: VuSample[] = [];
      // v6 M3 broadcast delay: clicks and keys heard while red come back on air ECHO_DELAY_MS later.
      let rec: { start: number; count: number } | null = null;
      let pendingSpells = 0;
      const echoTimers: ReturnType<typeof setTimeout>[] = [];
      let offTimer: ReturnType<typeof setTimeout> | null = null;
      const schedule = (t: number) => {
        if (!rec || rec.count >= ECHO_MAX_EVENTS) return;
        const at = echoPlan([t - rec.start])[0];
        if (at === undefined) return;
        const first = rec.count === 0;
        if (first) pendingSpells++;
        rec.count++;
        const delay = Math.max(0, rec.start + at - performance.now());
        echoTimers.push(setTimeout(() => {
          root.dataset.echo = 'on';
          // Reduced motion: one steady highlight for the whole replay instead of a flicker per event.
          if (reducedNow()) {
            if (offTimer) clearTimeout(offTimer);
            offTimer = setTimeout(() => { delete root.dataset.echo; }, ECHO_REDUCED_HOLD_MS);
            echoTimers.push(offTimer);
          } else echoTimers.push(setTimeout(() => { delete root.dataset.echo; }, ECHO_PULSE_MS));
          window.dispatchEvent(new CustomEvent('deadair:echo')); // the audio layer listens
          if (first) {
            pendingSpells--;
            useGame.getState().echo();
          }
        }, delay));
      };

      const locked = () => useGame.getState().locked; // v6 M2: input during a flood is not the desk's noise
      const onMove = (e: MouseEvent) => {
        if (locked()) return;
        if (!Number.isNaN(lastX) && !reducedNow()) moves.push({ t: performance.now(), d: Math.hypot(e.clientX - lastX, e.clientY - lastY) });
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onClick = () => {
        if (locked()) return;
        const t = performance.now();
        clicks.push(t);
        schedule(t);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.repeat || locked()) return;
        const t = performance.now();
        keys.push(t);
        schedule(t);
      };
      const onWheel = (e: WheelEvent) => !locked() && void wheels.push({ t: performance.now(), d: Math.abs(e.deltaY) + Math.abs(e.deltaX) });

      const prune = <T>(a: T[], now: number, ms: number, t: (x: T) => number) => {
        while (a.length && now - t(a[0]!) > ms) a.shift();
      };

      const tick = () => {
        frame = requestAnimationFrame(tick);
        const now = performance.now();
        prune(moves, now, POINTER_WINDOW_MS, (m) => m.t);
        prune(clicks, now, RATE_WINDOW_MS, (t) => t);
        prune(keys, now, RATE_WINDOW_MS, (t) => t);
        prune(wheels, now, RATE_WINDOW_MS, (w) => w.t);
        const pointer = moves.reduce((s, m) => s + m.d, 0) / (POINTER_WINDOW_MS / 1000);
        const wheel = wheels.reduce((s, w) => s + w.d, 0);
        const s: VuSample = {
          t: now,
          pointerPxPerS: pointer,
          clicksPerS: clicks.length,
          scrollFast: wheel > WHEEL_RED_PX_PER_S,
          typingFast: keys.length > KEYS_RED_PER_S,
        };
        samples.push(s);
        prune(samples, now, KEEP_MS, (x) => x.t);

        const level = Math.min(1, Math.max(pointer / POINTER_RED_PX_PER_S, clicks.length / CLICKS_RED_PER_S, wheel / WHEEL_RED_PX_PER_S, keys.length / KEYS_RED_PER_S));
        let runStart = now;
        for (let i = samples.length - 1; i >= 0 && isRed(samples[i]!); i--) runStart = samples[i]!.t;
        const run = isRed(s) ? now - runStart : -1;
        const loud = isLoud(samples);
        const vu = loud ? 'red' : run >= AMBER_AFTER_MS ? 'amber' : 'green';
        if (run < 0) {
          inSpell = false; // dropped out of red input
          rec = null;
        }
        if (loud && !inSpell) {
          inSpell = true;
          useGame.getState().noise();
          if (useGame.getState().echoes + pendingSpells < ECHO_MAX_PER_SHIFT) {
            rec = { start: now - RATE_WINDOW_MS, count: 0 };
            for (const t of [...clicks, ...keys].sort((a, b) => a - b)) schedule(t);
          }
          window.dispatchEvent(new CustomEvent('deadair:loud')); // the audio layer listens
        }
        const lv = (Math.round(level * 10) / 10).toFixed(1); // steps of 0.1: fewer style writes for the whole page
        if (lv !== lastLevel) { // an unchanged write still dirties style for the whole page
          lastLevel = lv;
          root.style.setProperty('--noise', lv);
        }
        if (root.dataset.vu !== vu) root.dataset.vu = vu;
      };

      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerdown', onClick);
      window.addEventListener('keydown', onKey);
      window.addEventListener('wheel', onWheel, { passive: true });
      frame = requestAnimationFrame(tick);
      return () => {
        cancelAnimationFrame(frame);
        echoTimers.forEach(clearTimeout);
        delete root.dataset.echo;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerdown', onClick);
        window.removeEventListener('keydown', onKey);
        window.removeEventListener('wheel', onWheel);
        root.style.setProperty('--noise', '0');
        root.dataset.vu = 'green';
      };
    };

    const sync = () => {
      const { phase, act } = useGame.getState();
      const on = phase === 'desk' && (act === 2 || act === 3);
      if (on && !stop) stop = start();
      else if (!on && stop) {
        stop();
        stop = null;
      }
    };
    sync();
    const unsub = useGame.subscribe(sync);
    return () => {
      unsub();
      stop?.();
      stop = null;
    };
  }, []);
}
