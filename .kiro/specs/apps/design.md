# Design: apps

- `MailApp` (`src/apps/MailApp.tsx`, styles in `src/apps/mail.css`, icons in `src/apps/mail/icons.tsx`) renders a top bar, rail, list and reading view from two possible mails (`offer`, `nd01`). The window is a container: below 44rem the rail keeps icons only and the list sits over the reading view. The reading footer (offer actions, Reply, Forward) is sticky. M.'s mail reads from `NOTE_BY_ID.nd01` and `useDesktop.notes.nd01`. The portal action calls `goTo('hr')`, `setPage('hr')`, `openWindow('browser')`.
- `BrowserApp` reads `useGame.phase` and `ending`. In an ending it renders `EndingScreen`; otherwise it renders the page for `useDesktop.page`. The address text is `ADDRESS[page]` in `src/public/pages.tsx`. The view is the scroll container (`browser__view`).
- `src/public/pages.tsx`: `HomePage`, `ArchivePage`, `SendPage`, `HrPage`, `SignInPage` and the shared `Shell`, `SiteMenu`, `Transcripts`. `src/data/site.ts` holds their text.
- `TeamPage` takes `ending` to show the flip from On shift to Missing. Rows come from `STAFF` and `COLLEAGUE_STAFF` for colleagues in `useGame.gone`.
- `FilesApp` lists `NOTES` by `folderOf(id, record)` and opens a row with `useDesktop.openNote`.
- `NotesApp` renders `HandoffDoc` (R.'s page, `handoffMissing(handoff.opens)`) or `NoteView` (lines with `RevealLine`). It reads `noteOpen`.
- Chat `FileCard` (in `src/desk/Chat.tsx`) is the Chat side of a note: a button that downloads once, then calls `openNote`.
- `EndingScreen` renders Missing (Team page flip and the next desk button), Home and Dead Air inside the Browser after a silence.
- Styles: `src/apps/apps.css` for the app classes, `src/public/public.css` for the pages; tokens only.

## Tests
`tests/apps/{mail,browser,files,notes}.test.tsx`, `tests/public/{public,offer}.test.tsx`, `tests/endings/endings.test.tsx`, `tests/desk/contamination.test.tsx` (Team rows), `tests/state/desktop.test.ts` (R.'s file counter).
