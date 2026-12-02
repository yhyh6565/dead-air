# Brief: agent B, apps and desk

Branch: `feat/v7-B`, in its own git worktree, from `main` after the contract (PR #21). Time box: 10 h (task sizes sum to 9 h). Stop and report at the box. B is on the critical path: push often.

## Read first
`docs/game-design.md` (sections 3.4 to 3.6, 4 to 8, 11 to 13), `docs/design-v7-desktop.md` (sections 2 to 9, 12), `docs/plan.md` (T12 to T18), `.kiro/steering/{copy,structure}.md`. Read `src/public/PublicSite.tsx`, `src/endings/EndingScreen.tsx`, `src/desk/*`, `src/data/{offer,endings,handoff,site}.ts`, `src/state/desktop.ts`, `tests/desk/*`, `tests/public/*`, `tests/endings/*`.

## Owns (edit only these)
`src/apps/**`; `src/desk/{Desk,Chat,HandoffDoc,Inbox,LetterView,Slot}.tsx`, `src/desk/{labels.ts,desk.css,era.css}`; `src/public/**`; `src/endings/**`; `src/ui/Wordmark.tsx`, `src/ui/NightWindow.tsx`; `src/data/{offer,endings,handoff,site}.ts`; `tests/apps/**`, `tests/public/**`, `tests/endings/**`, `tests/desk/{desk,panels,contamination,inbox}.test.tsx`. You delete: `src/desk/{TopBar.tsx,StaffTab.tsx,scrollBack.ts}` and `tests/desk/listeners.test.tsx`.

## Contract you must not change
`src/shell/layout.ts`, `src/state/{desktopTypes,desktop,format,ticker,notes}.ts`, `src/data/notes.ts` (shape), `src/data/chat.ts` (types), and their tests. If one is wrong, stop and report the exact change you need.
You use: `useDesktop` (`openWindow`, `closeWindow`, `openNote`, `deliverNote`, `setFolder`, `setPage`, `notes`, `handoff`, `noteOpen`, `page`, `folder`), `handoffMissing`, `formatClock`, `NOTES` and `NOTE_BY_ID` (copy arrives from agent C; `lines` may be empty until C merges, so render whatever `lines` holds).
Agent A renders your components inside `WindowFrame`; you render only the inside of each window. Agent C provides `noteScrollBack()` in `useGame`; until it merges, keep the call behind your own import of `scrollBack.ts` and switch when C lands.

## Tasks (done-when in `docs/plan.md`)
| Id | Task | Done when |
|---|---|---|
| T12 | `MailApp`: the offer email (moved from `PublicSite`). "Open the staff portal" opens the Browser; once `phase === 'desk'` it is plain text. M.'s mail (nd01) shows when `notes.nd01` exists, with its copy from `NOTES` | Offer copy unchanged; test for link and plain text |
| T13 | `BrowserApp`: read-only address bar per page (`nightsignal.fm`, `staff.nightsignal.fm`, `desk.nightsignal.fm/sign-in`), pages Home, Archive, Send, HR, Sign-in from `PublicSite`, the page is `useDesktop.page`; scroll container instead of `window.scrollTo`. During the shift it opens on `home` | Judge path through HR and sign-in works |
| T14 | `TeamPage` (from `StaffTab`): ND-01 to ND-06 Missing with logs, Dana (PR-02) and Theo (EN-01) once gone, ND-07 On shift or Missing. Team link in the HR portal after details are confirmed. Delete `StaffTab` | Six Missing rows; colleagues appear after deactivation |
| T15 | `FilesApp`: Downloads (Name, Where from, Added) and Trash (Name, Deleted), empty states "No files." and "Empty."; rows open the note in Notes through `openNote` (refusal shows "Not now."); nd04 in Trash; nd06 in Downloads until the third close, then Trash with 0 KB; nd07 | Tests pass |
| T16 | `NotesApp`: R.'s page through `HandoffDoc` with `handoffMissing(handoff.opens)` (R7 then R4), empty page when `handoff.gone`; `NoteView` for the other notes (lines, one hidden line with the spotlight reveal, "Last changed" from `changed`); nothing open reads "No file." | H1 end to end through the UI |
| T17 | `Chat`: `FileCard` for lines with `file` (visible once `notes[file]` exists, label from `time`; first press shows the 0.9 s download, instant under reduced motion, then `openNote`); "This message was deleted." when `handoff.gone` for nd06. `Desk`: remove top bar, panels, tabs, notes state, era hook; add the header "Shift HH:MM" (`data-testid="shift-clock"`); use `startTicker()`. `Inbox`: scroll-up attempts call `useGame.noteScrollBack()` (C adds it). Move `.desk-*` era rules into your files with `.desktop[data-era]` selectors and delete the token blocks from `src/desk/era.css` | Existing mechanic tests pass |
| T18 | Ending pages inside the Browser after the 2.5 s silence (Missing: Team page with ND-07 Missing and "ND-08 sign in"; Home: Send a letter; Dead Air: Archive). Update `data/{offer,endings,handoff,site}.ts` only where the new frame needs it; no copy changes otherwise | Three endings reachable |

Checkpoint at 12/3 00:00 KST: push `feat/v7-B` with Desk and Chat components working without TopBar (the Desk header clock) and Mail and Browser rendering inside any container.

## Tests
Run only your own: `npx vitest run tests/apps tests/public tests/endings tests/desk/desk.test.tsx tests/desk/panels.test.tsx tests/desk/contamination.test.tsx tests/desk/inbox.test.tsx` and `npx tsc --noEmit`. Run the full `npm test` once at the end. Update the old tests to the new containers; keep every copy assertion.

## Must not
Edit files you do not own (CSS for `menubar__`, `dock__`, `wframe__`, `banner__` is A's). Push to `main`. Merge. Add dependencies. Change in-world copy beyond what moves. Use the words player, level, game, retry, click, save, exposure, quota, segment, act or `!` in any in-world text.

## Returns
Changed and deleted files (absolute paths), test results for your scope and the final full run, open questions, anything you could not do, one line on what you did not check.
