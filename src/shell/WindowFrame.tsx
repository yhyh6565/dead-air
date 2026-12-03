import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { NOTE_BY_ID } from '../data/notes';
import { eraFor } from '../state/era';
import { useReducedMotion } from '../effects/useReducedMotion';
import { LAYOUT, SMALL_SCREEN_PX, coveredWindows, type WindowId } from './layout';
import { APP_NAME, FOLDER_NAME, PAGE_NAME, SHELL, deskWindowTitle } from './labels';
import { JITTER_EVERY, JITTER_MS, WINDOW_MOTION } from './motion';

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

/** Dock item id that owns a window (Files opens as Trash when it shows that folder; both Browsers are the Browser). */
export const dockIdFor = (id: WindowId, folder: string) => (id === 'files' && folder === 'trash' ? 'trash' : id === 'browser2' ? 'browser' : id);

export function WindowFrame({ id, children }: { id: WindowId; children?: ReactNode }) {
  const open = useDesktop((d) => d.open);
  const z = useDesktop((d) => d.z);
  const refused = useDesktop((d) => d.refused);
  const folder = useDesktop((d) => d.folder);
  const page = useDesktop((d) => d.page);
  const noteOpen = useDesktop((d) => d.noteOpen);
  const phase = useGame((g) => g.phase);
  const deskCode = useGame((g) => g.deskCode);
  const era = useGame((g) => eraFor(g.exposure));
  const small = useSmallScreen();
  const reduced = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  const isOpen = open.includes(id);
  const top = z[z.length - 1] === id;
  const lastZ = useRef(1);
  if (isOpen) lastZ.current = z.indexOf(id) + 1;

  // Open and close motion. A closed window stays mounted ('close') until its animation ends, then goes.
  // Reduced motion, and eras whose close is instant, skip the state: the window goes at once.
  const [wasOpen, setWasOpen] = useState(isOpen);
  const [motion, setMotion] = useState<'open' | 'close' | null>(null);
  if (isOpen !== wasOpen) {
    setWasOpen(isOpen);
    setMotion(reduced ? null : isOpen ? 'open' : WINDOW_MOTION[era].close > 0 ? 'close' : null);
  }
  useEffect(() => {
    if (!motion) return;
    const m = WINDOW_MOTION[era];
    const t = window.setTimeout(() => setMotion(null), (motion === 'open' ? m.openDelay + m.open : m.close) + 30);
    return () => window.clearTimeout(t);
  }, [motion, era]);

  // Era 0: the window grows from, and shrinks to, its Dock icon.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!motion || era !== 0 || !el) return;
    const icon = document.querySelector<HTMLElement>(`[data-dock="${dockIdFor(id, folder)}"]`);
    if (!icon) return;
    const a = el.getBoundingClientRect();
    const b = icon.getBoundingClientRect();
    el.style.transformOrigin = `${b.left + b.width / 2 - a.left}px ${b.top + b.height / 2 - a.top}px`;
  }, [motion]); // eslint-disable-line react-hooks/exhaustive-deps

  // Era 3: now and then a window jitters for one frame as it comes forward.
  const raises = useRef(0);
  const [jitter, setJitter] = useState(false);
  useEffect(() => {
    if (!top || era !== 3 || reduced) return;
    raises.current += 1;
    if (raises.current % JITTER_EVERY !== 0) return;
    setJitter(true);
    const t = window.setTimeout(() => setJitter(false), JITTER_MS);
    return () => window.clearTimeout(t);
  }, [top]); // eslint-disable-line react-hooks/exhaustive-deps

  const [notNow, setNotNow] = useState(false);
  useEffect(() => {
    if (!refused || refused.id !== id) return;
    setNotNow(true);
    const t = window.setTimeout(() => setNotNow(false), NOT_NOW_MS);
    return () => window.clearTimeout(t);
  }, [refused, id]);

  const closing = !isOpen && motion === 'close';
  if (!isOpen && !closing) return null;
  if (small && !closing && smallScreenWindow(open, z) !== id) return null;

  const layout = LAYOUT[phase === 'desk' ? 'shift' : 'pre'];
  const r = layout[id];
  const covered = coveredWindows(open, z, layout).includes(id);

  // Title bar: app name, then the file or page it shows.
  const detail =
    id === 'notes' ? (noteOpen ? NOTE_BY_ID[noteOpen].file : SHELL.noFile)
    : id === 'files' ? FOLDER_NAME[folder]
    : id === 'browser' ? PAGE_NAME[page]
    : id === 'browser2' ? PAGE_NAME.hr
    : null;
  const title = id === 'desk' ? deskWindowTitle(deskCode) : detail ? `${APP_NAME[id]} - ${detail}` : APP_NAME[id];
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

  const m = WINDOW_MOTION[era];
  const vars = { '--mo-open': `${m.open}ms`, '--mo-delay': `${m.openDelay}ms`, '--mo-close': `${m.close}ms` } as CSSProperties;
  const place: CSSProperties = small ? { zIndex: 1 } : { left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%`, zIndex: lastZ.current };

  return (
    <section
      ref={ref}
      className="wframe"
      role="region"
      aria-label={title}
      tabIndex={-1}
      data-window={id}
      data-top={top && !closing ? 'true' : undefined}
      data-full={small ? 'true' : undefined}
      data-motion={motion ?? undefined}
      data-jitter={jitter ? 'true' : undefined}
      inert={covered || closing ? true : undefined}
      aria-hidden={closing ? true : undefined}
      style={{ ...place, ...vars }}
      onPointerDownCapture={raise}
      onFocusCapture={raise}
      onKeyDown={onKeyDown}
    >
      <div className="wframe__bar">
        <div className="wframe__buttons">
          <button type="button" className="wframe__btn wframe__close" aria-label={SHELL.close} aria-disabled={closeAnswersNo ? 'true' : undefined} onClick={close} />
          <span className="wframe__btn" aria-hidden="true" />
          <span className="wframe__btn" aria-hidden="true" />
        </div>
        <span className="wframe__title">{title}</span>
        <span className="wframe__answer" role="status" aria-live="polite">{notNow ? SHELL.notNow : ''}</span>
      </div>
      <div className="wframe__body">{children}</div>
    </section>
  );
}
