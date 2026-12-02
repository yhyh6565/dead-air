// Files: Downloads (files that arrived) and Trash (files that were deleted). A row opens its note in Notes.
import { NOTES } from '../data/notes';
import { formatClock } from '../state/format';
import { useDesktop } from '../state/desktop';
import type { Folder, NoteId, NoteRecord } from '../state/desktopTypes';
import { LABELS } from '../desk/labels';
import './apps.css';

/** The folder a note sits in, or null while it is still only in Chat or Mail. R.'s file lands in Downloads once it has been opened. */
function folderOf(id: NoteId, rec: NoteRecord): Folder | null {
  if (rec.place === 'downloads' || rec.place === 'trash') return rec.place;
  return id === 'nd06' && rec.seen ? 'downloads' : null;
}

export function FilesApp() {
  const folder = useDesktop((d) => d.folder);
  const setFolder = useDesktop((d) => d.setFolder);
  const notes = useDesktop((d) => d.notes);
  const openNote = useDesktop((d) => d.openNote);
  const rows = NOTES.flatMap((n) => {
    const rec = notes[n.id];
    return rec && folderOf(n.id, rec) === folder ? [{ note: n, rec }] : [];
  });
  const tabs: [Folder, string][] = [['downloads', LABELS.downloads], ['trash', LABELS.trash]];
  return (
    <div className="files">
      <nav className="files__side" aria-label={LABELS.files}>
        {tabs.map(([f, label]) => (
          <button key={f} type="button" className="files__folder" aria-current={folder === f ? 'true' : undefined} onClick={() => setFolder(f)}>{label}</button>
        ))}
      </nav>
      <section className="files__list" aria-label={folder === 'trash' ? LABELS.trash : LABELS.downloads} tabIndex={0}>
        {rows.length === 0 ? (
          <p className="desk-muted files__empty">{folder === 'trash' ? LABELS.emptyTrash : LABELS.noFiles}</p>
        ) : (
          <table className="files__table">
            <thead>
              <tr>
                <th scope="col">{LABELS.fileName}</th>
                {folder === 'downloads' && <th scope="col">{LABELS.fileFrom}</th>}
                <th scope="col">{folder === 'downloads' ? LABELS.fileAdded : LABELS.fileDeleted}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ note, rec }) => (
                <tr key={note.id}>
                  <td>
                    <button type="button" className="files__name" data-testid={`files-row-${note.id}`} data-unread={rec.seen ? undefined : 'true'} onClick={() => openNote(note.id)}>{note.file}</button>
                    {rec.empty && <span className="files__size desk-muted"> {LABELS.zeroKb}</span>}
                  </td>
                  {folder === 'downloads' && <td>{rec.place === 'chat' ? LABELS.chat : LABELS.thisComputer}</td>}
                  <td className="mono">{folder === 'downloads' ? formatClock(rec.at) : note.changed}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
