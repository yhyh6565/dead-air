import { useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { NOTE_BY_ID } from '../data/notes';
import { eraFor } from '../state/era';
import { LAYOUT, SMALL_SCREEN_PX, coveredWindows, type WindowId } from './layout';
import { APP_NAME, FOLDER_NAME, PAGE_NAME, SHELL } from './labels';

export const NOT_NOW_MS = 1500;

const QUERY = `(max-width: ${SMALL_SCREEN_PX - 1}px)`;
const subscribe = (cb: () => void) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(QUERY);
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
};
/** True below SMALL_SCREEN_PX: only one window shows, full size. */
export function useSmallScreen(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(QUERY).matches,
    () => false,
  );
}

/** The one window that shows on a small screen: the Desk, else the top open window. */
export function smallScreenWindow(open: WindowId[], z: WindowId[]): WindowId | null {
  if (open.includes('desk')) return 'desk';
  return [...z].reverse().find((id) => open.includes(id)) ?? null;
}

/** Dock item id that owns a window (Files opens as Trash when it shows that folder). */
export const dockIdFor = (id: WindowId, folder: string) => (id === 'files' && folder === 'trash' ? 'trash' : id);

export function WindowFrame({ id, children }: { id: WindowId; children?: ReactNode }) {
  const open = useDesktop((d) => d.open);
  const z = useDesktop((d) => d.z);
  const refused = useDesktop((d) => d.refused);
  const folder = useDesktop((d) => d.folder);
  const page = useDesktop((d) => d.page);
  const noteOpen = useDesktop((d) => d.noteOpen);
  const phase = useGame((g) => g.phase);
  const era = useGame((g) => eraFor(g.exposure));
  const small = useSmallScreen();

  const [notNow, setNotNow] = useState(false);
  useEffect(() => {
    if (!refused || refused.id !== id) return;
    setNotNow(true);
    const t = window.setTimeout(() => setNotNow(false), NOT_NOW_MS);
    return () => window.clearTimeout(t);
  }, [refused, id]);

  if (!open.includes(id)) return null;
  if (small && smallScreenWindow(open, z) !== id) return null;

  const layout = LAYOUT[phase === 'desk' ? 'shift' : 'pre'];
  const r = layout[id];
  const covered = coveredWindows(open, z, layout).includes(id);
  const top = z[z.length - 1] === id;

  // Title bar: app name, then the file or page it shows.
  const detail =
    id === 'notes' ? (noteOpen ? NOTE_BY_ID[noteOpen].file : SHELL.noFile)
    : id === 'files' ? FOLDER_NAME[folder]
    : id === 'browser' ? PAGE_NAME[page]
    : null;
  const title = detail ? `${APP_NAME[id]} - ${detail}` : APP_NAME[id];
  const closeAnswersNo = id === 'desk' || (id === 'chat' && era >= 2);

  const raise = () => {
    if (useDesktop.getState().z.at(-1) !== id) useDesktop.getState().focusWindow(id);
  };
  const close = () => {
    const closed = useDesktop.getState().closeWindow(id, era);
    if (closed) document.querySelector<HTMLElement>(`[data-dock="${dockIdFor(id, useDesktop.getState().folder)}"]`)?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || e.defaultPrevented || id === 'desk') return;
    e.preventDefault();
    close();
  };

  return (
    <section
      className="wframe"
      role="region"
      aria-label={title}
      tabIndex={-1}
      data-window={id}
      data-top={top ? 'true' : undefined}
      data-full={small ? 'true' : undefined}
      inert={covered ? true : undefined}
      style={small ? { zIndex: 1 } : { left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%`, zIndex: z.indexOf(id) + 1 }}
      onPointerDownCapture={raise}
      onFocusCapture={raise}
      onKeyDown={onKeyDown}
    >
      <header className="wframe__bar">
        <div className="wframe__buttons">
          <button type="button" className="wframe__btn wframe__close" aria-label={SHELL.close} aria-disabled={closeAnswersNo ? 'true' : undefined} onClick={close} />
          <span className="wframe__btn" aria-hidden="true" />
          <span className="wframe__btn" aria-hidden="true" />
        </div>
        <span className="wframe__title">{title}</span>
        <span className="wframe__answer" role="status" aria-live="polite">{notNow ? SHELL.notNow : ''}</span>
      </header>
      <div className="wframe__body">{children}</div>
    </section>
  );
}
