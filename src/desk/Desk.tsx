import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { TopBar } from './TopBar';
import { Inbox } from './Inbox';
import { LetterView } from './LetterView';
import { Slot } from './Slot';
import { Chat } from './Chat';
import { HandoffDoc, NOTES_OPENS, notesMissing } from './HandoffDoc';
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
  const toggle = (p: 'handoff' | 'staff') => setPanel((cur) => (cur === p ? null : p));

  // R.'s notes arrive in chat as a file. Each reopen loses one more rule; after the last close the
  // message is deleted (user decision 2026-12-02).
  const [notesOpens, setNotesOpens] = useState(0);
  const [notesGone, setNotesGone] = useState(false);
  const openNotes = (from: HTMLElement) => {
    if (notesGone) return;
    tabRefs.current.handoff = from as HTMLButtonElement;
    setNotesOpens((n) => n + 1);
    setPanel('handoff');
  };
  const wasOpen = useRef(false);
  useEffect(() => {
    if (panel === 'handoff') wasOpen.current = true;
    else if (wasOpen.current) {
      wasOpen.current = false;
      if (notesOpens >= NOTES_OPENS) setNotesGone(true);
    }
  }, [panel, notesOpens]);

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
            <section ref={panelRef} tabIndex={-1} className="desk-panel" aria-label={panel === 'handoff' ? LABELS.handoff : LABELS.staff} data-kind={panel === 'handoff' ? 'notes' : undefined}>
              {panel === 'handoff' && <p className="desk-notes__bar" aria-hidden="true">{LABELS.handoff}</p>}
              <button type="button" className="desk-btn desk-panel__close" onClick={() => setPanel(null)}>{LABELS.close}</button>
              {panel === 'handoff' ? <HandoffDoc missing={notesMissing(notesOpens)} /> : <StaffTab />}
            </section>
          )}
        </div>
        <Chat notes={{ gone: notesGone, opened: notesOpens > 0 }} onOpenNotes={openNotes} />
        <nav className="desk-tabs" aria-label={LABELS.panels}>
          <button type="button" ref={(el) => { tabRefs.current.staff = el; }} aria-expanded={panel === 'staff'} onClick={() => toggle('staff')}>
            {LABELS.staff}
          </button>
        </nav>
      </main>
    </div>
  );
}
