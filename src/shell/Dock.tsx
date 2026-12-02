import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { feedKey } from '../state/chatFeed';
import { eraFor } from '../state/era';
import { useReducedMotion } from '../effects/useReducedMotion';
import { ICONS, type DockId } from './icons';
import { focusFrame } from './WindowLayer';
import { APP_NAME, SHELL } from './labels';
import type { WindowId } from './layout';
import { PRESS_MS, canBeIgnored, ignoredPress } from './motion';

/** Fixed order in every era. The divider sits before Files. */
export const DOCK_ORDER: readonly DockId[] = ['mail', 'browser', 'desk', 'chat', 'notes', 'files', 'trash'];
const NAME: Record<DockId, string> = { ...APP_NAME, trash: 'Trash' };
const EARLY: ReadonlySet<DockId> = new Set(['mail', 'browser']);

/** Dock items open only when the store would let them open. */
export const dockEnabled = (id: DockId, phase: string) => phase === 'desk' || EARLY.has(id);

export function Dock() {
  const phase = useGame((g) => g.phase);
  const open = useDesktop((d) => d.open);
  const folder = useDesktop((d) => d.folder);
  const notes = useDesktop((d) => d.notes);
  const feedCount = useGame((g) => {
    const k = feedKey(g);
    return k ? k.split('|').length : 0;
  });
  const era = useGame((g) => eraFor(g.exposure));
  const reduced = useReducedMotion();
  const [cur, setCur] = useState(0);
  // The press state of an item (bounce, inset, blink). Era 3 has none; it ignores some presses instead.
  const [pressed, setPressed] = useState<{ id: DockId; n: number } | null>(null);
  useEffect(() => {
    if (!pressed) return;
    const t = window.setTimeout(() => setPressed(null), PRESS_MS[era] || 200);
    return () => window.clearTimeout(t);
  }, [pressed, era]);
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Chat is read while its window is open; lines that arrive after that light the badge.
  const chatRead = useRef(feedCount);
  if (open.includes('chat') || phase !== 'desk') chatRead.current = feedCount;

  const unseen = (place: string) => Object.values(notes).filter((n) => n && n.place === place && !n.seen).length;
  const badge = (id: DockId): number => {
    if (id === 'mail') return (phase === 'public' ? 1 : 0) + unseen('mail');
    if (id === 'chat') return Math.max(0, feedCount - chatRead.current);
    if (id === 'files') return unseen('downloads');
    return 0;
  };
  const trashFull = Object.values(notes).some((n) => n && n.place === 'trash');

  const run = (id: DockId) => {
    if (!dockEnabled(id, phase)) return;
    if (!reduced) {
      setPressed((p) => ({ id, n: (p?.n ?? 0) + 1 }));
      // Era 3: every 5th press of a window other than the Desk or Chat does nothing, and never during a flood.
      if (era === 3 && canBeIgnored(id) && !useGame.getState().locked && ignoredPress()) return;
    }
    const d = useDesktop.getState();
    const win: WindowId = id === 'trash' ? 'files' : id;
    if (id === 'trash') d.setFolder('trash');
    else if (id === 'files') d.setFolder('downloads');
    if (!d.openWindow(win)) return;
    d.focusWindow(win);
    focusFrame(win);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    const to = e.key === 'Home' ? 0 : e.key === 'End' ? DOCK_ORDER.length - 1 : step ? (cur + step + DOCK_ORDER.length) % DOCK_ORDER.length : -1;
    if (to < 0) return;
    e.preventDefault();
    setCur(to);
    refs.current[DOCK_ORDER[to]!]?.focus();
  };

  return (
    <div className="dock-wrap">
      <div className="dock" role="toolbar" aria-label={SHELL.dock} aria-orientation="horizontal" onKeyDown={onKeyDown}>
        {DOCK_ORDER.map((id, i) => {
          const enabled = dockEnabled(id, phase);
          const n = enabled ? badge(id) : 0;
          const win = id === 'trash' ? 'files' : id;
          const windows = id === 'browser' ? open.filter((w) => w === 'browser' || w === 'browser2').length : open.includes(win) ? 1 : 0;
          const running = enabled && windows > 0 && (id === 'trash' ? folder === 'trash' : id === 'files' ? folder !== 'trash' : true);
          const state = id === 'trash' ? (trashFull ? SHELL.trashFull : SHELL.trashEmpty) : null;
          return (
            <span key={id} className="dock__slot">
              {id === 'files' && <span className="dock__divider" aria-hidden="true" />}
              <button
                type="button"
                ref={(el) => { refs.current[id] = el; }}
                className="dock__item"
                data-dock={id}
                data-n={i + 1}
                data-running={running ? 'true' : undefined}
                data-count={running && windows > 1 ? windows : undefined}
                data-press={pressed?.id === id && era !== 3 ? 'true' : undefined}
                data-full={id === 'trash' ? String(trashFull) : undefined}
                aria-disabled={enabled ? undefined : 'true'}
                tabIndex={i === cur ? 0 : -1}
                onFocus={() => setCur(i)}
                onClick={() => run(id)}
              >
                <span className="dock__icon">{ICONS[id]}</span>
                <span className="dock__label">{NAME[id]}</span>
                {n > 0 && <span className="dock__badge" aria-hidden="true">{n}</span>}
                <span className="sr-only">
                  {n > 0 ? `, ${n} ${id === 'files' ? SHELL.newFiles : SHELL.unread}` : ''}
                  {state ? `, ${state}` : ''}
                  {running ? (windows > 1 ? `, ${windows} windows open` : ', open') : ''}
                </span>
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}
