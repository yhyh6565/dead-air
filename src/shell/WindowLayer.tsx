import { useEffect, type ReactNode } from 'react';
import { useDesktop } from '../state/desktop';
import { WINDOW_IDS, type WindowId } from './layout';
import { useSmallScreen } from './WindowFrame';
import { SHELL } from './labels';

/** Move keyboard focus to a window's frame once React has shown it on top. */
export function focusFrame(id: WindowId): void {
  queueMicrotask(() => document.querySelector<HTMLElement>(`[data-window="${id}"]`)?.focus());
}

/** Holds the window frames. Children are in the fixed DOM order: desk, chat, notes, mail, files, browser. F6 cycles windows. */
export function WindowLayer({ children }: { children?: ReactNode }) {
  const small = useSmallScreen();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'F6') return;
      const { open, focusWindow } = useDesktop.getState();
      const ring = WINDOW_IDS.filter((id) => open.includes(id));
      if (!ring.length) return;
      e.preventDefault();
      const active = document.activeElement?.closest<HTMLElement>('[data-window]')?.dataset.window as WindowId | undefined;
      const at = active ? ring.indexOf(active) : -1;
      const next = ring[(at + (e.shiftKey ? -1 : 1) + ring.length) % ring.length]!;
      focusWindow(next);
      focusFrame(next);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="window-layer" id="window-layer">
      {small && <p className="window-layer__note">{SHELL.narrowNote}</p>}
      {children}
    </div>
  );
}
