// Notes: reads one file. No list inside it; files open from Chat, Files or a banner (useDesktop.openNote).
import { HANDOFF } from '../data/handoff';
import { NOTE_BY_ID } from '../data/notes';
import { fill } from '../data/fill';
import { useDesktop, handoffMissing } from '../state/desktop';
import { useGame } from '../state/store';
import { HandoffDoc } from '../desk/HandoffDoc';
import { LABELS } from '../desk/labels';
import { RevealLine } from '../effects/RevealLine';
import type { NoteId } from '../state/desktopTypes';
import './apps.css';

/** A predecessor note: its lines, one of them hidden under the spotlight, and when the file last changed. */
export function NoteView({ id }: { id: NoteId }) {
  const note = NOTE_BY_ID[id];
  const persona = useGame((g) => g.persona);
  return (
    <>
      <h2 className="desk-h">{note.file}</h2>
      {note.lines.map((l) => (
        <p key={l.id}>
          {l.hidden ? (
            <RevealLine id={l.id} surface={fill(l.text, persona)} hidden={fill(l.hidden, persona)} />
          ) : (
            fill(l.text, persona)
          )}
        </p>
      ))}
      <p className="notesapp__changed desk-muted">{LABELS.lastChanged} {note.changed}</p>
    </>
  );
}

export function NotesApp() {
  const noteOpen = useDesktop((d) => d.noteOpen);
  const handoff = useDesktop((d) => d.handoff);
  let body: React.ReactNode;
  if (!noteOpen) body = <p className="desk-muted">{LABELS.noFile}</p>;
  else if (noteOpen === 'nd06') {
    // The Trash copy is 0 KB: an empty page.
    body = handoff.gone ? <p className="sr-only">{HANDOFF.title}: {LABELS.emptyFile}</p> : <HandoffDoc missing={handoffMissing(handoff.opens)} />;
  } else body = <NoteView id={noteOpen} />;
  return (
    <div className="notesapp" tabIndex={0} data-empty={!noteOpen || (noteOpen === 'nd06' && handoff.gone) ? 'true' : undefined}>
      {body}
    </div>
  );
}
