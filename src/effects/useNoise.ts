import { useEffect } from 'react';
import { useGame } from '../state/store';
import { isLoud } from '../state/rules';
import type { VuSample } from '../state/types';
import { CLICKS_RED_PER_S, NOISE_AMBER_LEAD_MS, NOISE_RED_MS, POINTER_RED_PX_PER_S } from '../data/timings';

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

      const onMove = (e: MouseEvent) => {
        if (!Number.isNaN(lastX) && !reducedNow()) moves.push({ t: performance.now(), d: Math.hypot(e.clientX - lastX, e.clientY - lastY) });
        lastX = e.clientX;
        lastY = e.clientY;
      };
      const onClick = () => void clicks.push(performance.now());
      const onKey = (e: KeyboardEvent) => {
        if (!e.repeat) keys.push(performance.now());
      };
      const onWheel = (e: WheelEvent) => void wheels.push({ t: performance.now(), d: Math.abs(e.deltaY) + Math.abs(e.deltaX) });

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
        if (run < 0) inSpell = false; // dropped out of red input
        if (loud && !inSpell) {
          inSpell = true;
          useGame.getState().noise();
          window.dispatchEvent(new CustomEvent('deadair:loud')); // the audio layer listens
        }
        const lv = level.toFixed(3);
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
