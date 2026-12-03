import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { logEntries, readLength, type ChipStatus } from './log';
import { useGame } from '../state/store';
import { getLetter } from '../data/lookup';
import { fill } from '../data/fill';
import { LABELS } from './labels';
import { useReducedMotion } from '../effects/useReducedMotion';

/** Drift speed of the on-air feed, px per second. */
const DRIFT_PX_PER_S = 8;
const FALLBACK_ROW_PX = 64;
/** Each try to scroll back up the inbox counts toward D.'s note (two tries unlock it). */
const noteScrollBack = () => useGame.getState().noteScrollBack();
const UP_KEYS = new Set(['ArrowUp', 'PageUp', 'Home']);

const CHIP_TEXT: Record<ChipStatus, string> = { new: LABELS.chipNew, next: LABELS.chipNext, aired: LABELS.chipAired, held: LABELS.chipHeld };
const Chip = ({ status }: { status: ChipStatus }) => <span className="desk-chip" data-status={status}>{CHIP_TEXT[status]}</span>;

export function Inbox() {
  const inbox = useGame((g) => g.inbox);
  const slot = useGame((g) => g.slot);
  const airedIds = useGame((g) => g.aired);
  const rejectedIds = useGame((g) => g.rejected);

  const selected = useGame((g) => g.selected);
  const act = useGame((g) => g.act);
  const persona = useGame((g) => g.persona);
  const stamps = useGame((g) => g.stamps);
  const log = useMemo(() => logEntries(slot, airedIds, rejectedIds, stamps), [slot, airedIds, rejectedIds, stamps]);
  const select = useGame((g) => g.select);
  const onAir = act === 2 || act === 3;
  const reduced = useReducedMotion();
  const drifting = onAir && !reduced;
  const viewRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const offset = useRef(0); // px; row i sits at offset + i * rowPx
  const prevTop = useRef<string | undefined>(undefined);

  // Act 1 lists newest on top, like on air. Display order only; the store keeps oldest first.
  const shown = act === 1 ? [...inbox].reverse() : inbox;

  const rowPx = () => listRef.current?.firstElementChild?.getBoundingClientRect().height || FALLBACK_ROW_PX;
  const write = () => viewRef.current?.style.setProperty('--inbox-offset', `${offset.current}px`);

  // A letter entering at the top pushes the others down by one row. Shift the offset
  // back by the same amount so nothing jumps; the new row slides in from above.
  useLayoutEffect(() => {
    const k = prevTop.current === undefined ? 0 : inbox.indexOf(prevTop.current);
    if (drifting && k > 0) {
      offset.current = Math.max(offset.current - k * rowPx(), -rowPx());
      write();
    } else if (drifting && k < 0 && inbox[0] !== undefined) {
      // The old top letter was handled by the player: restart the feed at the top.
      offset.current = -rowPx();
      write();
    }
    prevTop.current = inbox[0];
  }, [inbox, drifting]);

  // Drift: one rAF loop that writes a CSS variable. React is not involved per frame.
  useEffect(() => {
    if (!drifting) {
      offset.current = 0;
      viewRef.current?.style.removeProperty('--inbox-offset');
      return;
    }
    let id = 0;
    let last: number | null = null;
    // Layout reads once, and again on resize: not every frame (a read after the write forces layout).
    let h = viewRef.current?.clientHeight ?? 0;
    let row = rowPx();
    const measure = () => {
      h = viewRef.current?.clientHeight ?? 0;
      row = rowPx();
    };
    window.addEventListener('resize', measure);
    const frame = (now: number) => {
      const dt = last === null ? 0 : Math.min(now - last, 250);
      last = now;
      offset.current += (DRIFT_PX_PER_S * dt) / 1000;
      write();
      // A row whose top has passed the bottom edge is handled: it leaves for good.
      // Not aired, not rejected. One store write per removal, none otherwise.
      if (h > 0) {
        const g = useGame.getState();
        const gone = g.inbox.filter((_, i) => offset.current + i * row >= h);
        if (gone.length) {
          measure(); // the list changed: re-read once
          useGame.setState({
            inbox: g.inbox.filter((x) => !gone.includes(x)),
            selected: g.selected && gone.includes(g.selected) ? null : g.selected,
          });
        }
      }
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', measure);
    };
  }, [drifting]);

  // Nothing above the top can be scrolled back to. Count the attempts.
  useEffect(() => {
    const el = viewRef.current;
    if (!el || !onAir) return;
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY < 0) {
        e.preventDefault();
        noteScrollBack();
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (UP_KEYS.has(e.key)) {
        e.preventDefault();
        noteScrollBack();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('keydown', onKey);
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('keydown', onKey);
    };
  }, [onAir]);

  return (
    <nav className="desk-inbox" aria-label={LABELS.inbox}>
      <h2 className="desk-h">{LABELS.inbox}</h2>
      <div className="desk-inbox__view" data-onair={onAir ? 'true' : undefined} ref={viewRef}>
        <ul ref={listRef}>
          {shown.map((id, i) => {
            const l = getLetter(id);
            if (!l) return null;
            return (
              <li key={id}>
                <button
                  type="button"
                  className="desk-row"
                  data-selected={selected === id ? 'true' : undefined}
                  data-top={onAir && i === 0 ? 'true' : undefined}
                  aria-current={selected === id ? 'true' : undefined}
                  onClick={() => select(id)}
                >
                  <span className="mono desk-row__time">{stamps[id] ?? l.sentAt}</span>{' '}
                  <span className="mono desk-row__len" title={LABELS.readLength}>{readLength(l.lines.length)}</span>{' '}
                  <span className="desk-row__sender">{fill(l.sender, persona)}</span>{' '}
                  <Chip status="new" />{' '}
                  <span className="desk-row__line">{fill(l.lines[0]?.text ?? '', persona)}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
      {log.length > 0 && (
        <ul className="desk-log" aria-label={LABELS.played}>
          {log.map(({ id, status }) => {
            const l = getLetter(id);
            if (!l) return null;
            return (
              <li key={id} className="desk-log__row" data-status={status}>
                <span className="mono desk-log__time">{stamps[id] ?? l.sentAt}</span>{' '}
                <span className="desk-log__sender">{fill(l.sender, persona)}</span>{' '}
                <Chip status={status} />
              </li>
            );
          })}
        </ul>
      )}
    </nav>
  );
}
