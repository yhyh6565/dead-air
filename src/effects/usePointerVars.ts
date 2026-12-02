import { useEffect, type RefObject } from 'react';

/**
 * Writes the pointer position (px, relative to the element) to --mx / --my
 * from a requestAnimationFrame callback. No React state: no re-render per move.
 * Listens on the window, so the spotlight works as the cursor nears the line, not only on it.
 */
export function usePointerVars(ref: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let cx = -9999;
    let cy = -9999;
    const flush = () => {
      frame = 0;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${cx - r.left}px`);
      el.style.setProperty('--my', `${cy - r.top}px`);
    };
    const queue = () => { if (!frame) frame = requestAnimationFrame(flush); };
    const onMove = (e: PointerEvent) => { cx = e.clientX; cy = e.clientY; queue(); };
    const onLeave = () => { cx = -9999; cy = -9999; queue(); };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onLeave);
    window.addEventListener('scroll', queue, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('scroll', queue, { capture: true });
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ref]);
}
