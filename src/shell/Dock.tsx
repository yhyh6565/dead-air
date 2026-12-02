import { useRef, useState } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { feedKey } from '../state/chatFeed';
import { ICONS, type DockId } from './icons';
import { focusFrame } from './WindowLayer';
import { APP_NAME, SHELL } from './labels';
import type { WindowId } from './layout';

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
  const [cur, setCur] = useState(0);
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
          const running = enabled && open.includes(win) && (id === 'trash' ? folder === 'trash' : id === 'files' ? folder !== 'trash' : true);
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
                  {running ? ', open' : ''}
                </span>
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}
