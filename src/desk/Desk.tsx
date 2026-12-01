import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { TopBar } from './TopBar';
import { Inbox } from './Inbox';
import { LetterView } from './LetterView';
import { Slot } from './Slot';
import { Chat } from './Chat';
import { HandoffDoc } from './HandoffDoc';
import { StaffTab } from './StaffTab';
import { SoundPrompt } from './SoundPrompt';
import { LABELS } from './labels';
import { eraFor, ERA_GLITCH_MS } from '../state/era';
import './desk.css';
import './era.css';

export function Desk() {
  const act = useGame((g) => g.act);

  // The one rAF loop. It drives the store clock.
  useEffect(() => {
    let id = 0;
    let last = performance.now();
    const frame = (now: number) => {
      const dt = Math.min(now - last, 250); // a background tab must not jump the clock
      last = now;
      useGame.getState().tick(dt);
      id = requestAnimationFrame(frame);
    };
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, []);

  const [panel, setPanel] = useState<'handoff' | 'staff' | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const opened = useRef<'handoff' | 'staff' | null>(null);

  // Focus moves into the panel on open and back to its tab button on close.
  useEffect(() => {
    if (panel) {
      opened.current = panel;
      panelRef.current?.focus();
    } else if (opened.current) {
      tabRefs.current[opened.current]?.focus();
      opened.current = null;
    }
  }, [panel]);
  useEffect(() => {
    if (!panel) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanel(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [panel]);
  const [handoffSeen, setHandoffSeen] = useState(false);
  useEffect(() => {
    if (panel === 'handoff') setHandoffSeen(true);
  }, [panel]);
  const toggle = (p: 'handoff' | 'staff') => setPanel((cur) => (cur === p ? null : p));

  // Era decay: the desk falls one era back per exposure and breaks for a moment as it falls.
  const era = useGame((g) => eraFor(g.exposure));
  const prevEra = useRef(era);
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    if (era <= prevEra.current) { prevEra.current = era; return; }
    prevEra.current = era;
    setGlitch(true);
    const id = window.setTimeout(() => setGlitch(false), ERA_GLITCH_MS);
    return () => window.clearTimeout(id);
  }, [era]);

  const final = act === 4;
  return (
    <div data-surface="desk" className="desk" data-era={era} data-glitch={glitch ? 'true' : undefined}>
      {/* Era 3 crushes panel headings into coarse pixels (era.css). */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <filter id="era-crush" x="0" y="0">
          <feFlood x="1" y="1" width="1" height="1" />
          <feComposite width="3" height="3" />
          <feTile result="grid" />
          <feComposite in="SourceGraphic" in2="grid" operator="in" />
          <feMorphology operator="dilate" radius="1" />
        </filter>
      </svg>
      <TopBar />
      <SoundPrompt />
      <main className="desk-grid" data-final={final ? 'true' : undefined}>
        <h1 className="sr-only">{LABELS.deskTitle}</h1>
        {!final && <Inbox />}
        <div className="desk-centre">
          {/* While a panel covers the centre, what lies under it cannot take focus. */}
          <div className="desk-centre__main" inert={panel ? true : undefined}>
            {!final && <Slot />}
            <LetterView />
          </div>
          {panel && (
            <section ref={panelRef} tabIndex={-1} className="desk-panel" aria-label={panel === 'handoff' ? LABELS.handoff : LABELS.staff}>
              <button type="button" className="desk-btn desk-panel__close" onClick={() => setPanel(null)}>{LABELS.close}</button>
              {panel === 'handoff' ? <HandoffDoc /> : <StaffTab />}
            </section>
          )}
        </div>
        <Chat />
        <nav className="desk-tabs" aria-label={LABELS.panels}>
          {(['handoff', 'staff'] as const).map((p) => (
            <button key={p} type="button" ref={(el) => { tabRefs.current[p] = el; }} aria-expanded={panel === p} data-hint={p === 'handoff' && !handoffSeen ? 'true' : undefined} onClick={() => toggle(p)}>
              {LABELS[p]}
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
}
