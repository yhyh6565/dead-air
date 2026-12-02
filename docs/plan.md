# Build plan v7 (2026-12-02 to 2026-12-04)

Goal: ship the desktop version of Dead Air (`docs/game-design.md`) and keep `?press=1` working.
Technical design, contract and risks: `docs/design-v7-desktop.md`.
Deadline: submit 2026-12-04 20:00 KST. Hard limit 2026-12-05 07:00 KST. Feature freeze 2026-12-03 18:00 KST.

## Agents and ownership

Three agents work in separate git worktrees. Each owns its files exclusively. The parent writes the contract first and integrates.

| Agent | Owns | Hours |
|---|---|---|
| Parent | Contract commit, merge, seams, final checks | 1.5 + 2 |
| A shell | `src/shell/**`, `src/state/desktop.ts`, `src/App.tsx`, `src/main.tsx`, `src/ui/tokens.css`, `src/effects/**`, `src/audio/SoundToggle.tsx`, `src/desk/SoundPrompt.tsx`, `src/desk/era.css` (moved), `tests/shell/**`, `tests/effects/**`, `tests/audio/**`, `tests/a11y/**`, `tests/desk/era.test.tsx`, `tests/state/desktop.test.ts` | 4.5 |
| B apps | `src/apps/**`, `src/desk/{Desk,Chat,HandoffDoc,Inbox,LetterView,Slot,StaffTab,TopBar,labels,scrollBack}`, `src/desk/desk.css`, `src/public/**`, `src/endings/**`, `src/data/site.ts`, `tests/apps/**`, `tests/public/**`, `tests/endings/**`, `tests/desk/{desk,panels,contamination,inbox}.test.tsx` | 5.5 |
| C state and content | `src/state/{store,notes,notesBridge,chatFeed,url,rules}.ts`, `src/data/{notes,chat,letters,staff,ladder,types}.ts`, `scripts/lint-content.mjs`, `tests/state/**` (not `desktop.test.ts`), `tests/content/**`, `tests/sim/**`, `tests/desk/listeners.test.tsx` | 4.5 |

Merge order: C, then A, then B.

## Tasks

| Id | Task | Owner | Files | Size | Done when |
|---|---|---|---|---|---|
| T00 | Contract commit: layout constants, desktop types, store stub, `format.ts`, notes types and stubs, names list | Parent | `src/shell/layout.ts`, `src/state/{desktopTypes,desktop,format,notes}.ts`, `src/data/notes.ts` | 1.5 h | `tsc --noEmit` and `npm test` pass; three worktrees created from it |
| T01 | Pure rules: `notesDue`, `triggerMet`, properties N1 to N8, `menuClockMin`, `preludeClock`, M1 and M2 | C | `src/state/notes.ts`, `tests/state/notes.property.test.ts`, `tests/state/format.test.ts` | 1.5 h | Properties pass with 1,000 runs |
| T02 | Store: `scrollUps`, `noteScrollBack`, `retry` and `newShift` behaviour; notes bridge; `url.ts` opens Desk and Chat and delivers due notes silently | C | `src/state/{store,notesBridge,url}.ts`, `tests/state/{store,v6store,url}.test.ts` | 1.5 h | `?press=1` and `?act=3&exposure=3` assertions pass |
| T03 | Notes copy into `notes.ts` (five notes plus ND-07, banners, triggers); K.'s chat file line; Canal Row letter edit; `04:45 File changed.` in logs | C | `src/data/{notes,chat,letters,staff}.ts` | 1 h | Copy matches `docs/game-design.md` section 8 word for word |
| T04 | Content lint: notes rules, banned words, hidden-line count, clock trigger bound; run balance sim | C | `scripts/lint-content.mjs`, `tests/content/content.test.ts`, `tests/sim/balance.test.ts` | 0.5 h | Lint catches a planted bad note; balance unchanged |
| T05 | Desktop root: attributes, rAF loop, `useNoise`, era break hook, skip link, wallpaper; era file moved to `src/shell/era.css` | A | `src/shell/{Desktop,useEraBreak,Wallpaper}.tsx`, `src/shell/era.css`, `src/App.tsx` | 1 h | App renders with one window; four eras change tokens on the root |
| T06 | Desktop store: windows, z-order, refusals, folder, page, note record, handoff counter, banners, held | A | `src/state/desktop.ts`, `tests/state/desktop.test.ts` | 1 h | W1 and H1 pass |
| T07 | Menu bar: logo, app name, labels, mic meter, ON AIR, listeners, sound, desk code, menu clock (prelude and two-clock rule) | A | `src/shell/MenuBar.tsx` | 1 h | Menu clock follows `menuClockMin`; echo and noise tests pass on the new selectors |
| T08 | Dock: seven items, roving tabindex, badges, running dots, icons (CSS and SVG) | A | `src/shell/{Dock,icons}.tsx`, `tests/shell/dock.test.tsx` | 1 h | Keyboard order same in four eras |
| T09 | Window frame and layer: fixed layouts, title bar, three round buttons, Close, "Not now.", Escape, F6 | A | `src/shell/{WindowFrame,WindowLayer}.tsx`, `tests/shell/windows.test.tsx` | 1 h | Fixed DOM order; z-order changes only styles |
| T10 | Banner host and sound sheet; flood root retarget; effects selectors | A | `src/shell/BannerHost.tsx`, `src/effects/**`, `src/desk/SoundPrompt.tsx`, `tests/shell/banner.test.tsx`, `tests/effects/**` | 1 h | Banner waits while held; flood fills menu bar and Dock |
| T11 | Era surfaces for menu bar, Dock (strip, text row, hidden items), wallpaper, window frames; axe loop over eras and windows | A | `src/shell/era.css`, `tests/a11y/a11y.test.tsx`, `tests/desk/era.test.tsx` | 1 h | Axe clean in all four eras; era screenshots per window |
| T12 | MailApp: offer email (moved), M.'s mail, unread badge | B | `src/apps/MailApp.tsx`, `tests/public/offer.test.tsx` | 0.75 h | Offer copy unchanged; "Open the staff portal" opens the Browser |
| T13 | BrowserApp: address bar, pages (Home, Archive, Send, HR, Sign-in), scroll container, page from `phase` | B | `src/apps/BrowserApp.tsx`, `src/public/**`, `tests/public/public.test.tsx`, `tests/apps/browser.test.tsx` | 1.5 h | Judge path through HR and sign-in works; Desk and Chat open at sign-in |
| T14 | Team page (from StaffTab), Team link rule, colleagues once gone; delete StaffTab | B | `src/apps/TeamPage.tsx`, `src/desk/StaffTab.tsx`, `tests/desk/contamination.test.tsx` | 0.75 h | Six Missing rows; Dana and Theo appear after deactivation |
| T15 | FilesApp: Downloads and Trash lists, empty states, badges, nd04 in the Trash, nd06 moves on the third close | B | `src/apps/FilesApp.tsx`, `tests/apps/files.test.tsx` | 1 h | Tests pass |
| T16 | NotesApp: R.'s doc and `NoteView` with spotlight reveal; every open path counts; switching files counts as a close | B | `src/apps/NotesApp.tsx`, `src/desk/HandoffDoc.tsx`, `tests/apps/notes.test.tsx` | 1 h | H1 end to end |
| T17 | Chat `FileCard` for R. and K.; Desk slimmed (shift clock header, no top bar, no panels); Inbox calls `noteScrollBack` | B | `src/desk/{Chat,Desk,Inbox,labels,desk.css}`, `tests/desk/{desk,panels,inbox}.test.tsx` | 1 h | Existing mechanic tests pass |
| T18 | Endings inside the Browser after the silence; windows close first | B | `src/endings/EndingScreen.tsx`, `tests/endings/endings.test.tsx` | 0.75 h | Three endings reachable |
| I01 | Merge C, A, B; fix seams; delete `TopBar.tsx` and `scrollBack.ts` | Parent | all | 1 h | `npm test`, `tsc --noEmit`, `npm run build` pass |
| I02 | Judge test; qa-player: one run per ending, reduced motion run, keyboard run | Parent and qa-player | `tests/shell/judge.test.tsx` | 1 h | No stuck state; `?press=1` shows Desk and Chat only |
| I03 | 60 fps check with five windows and a flood; contrast and era screenshots | Parent | none | 0.5 h | No long frames in a 30 s trace |
| X01 | Cut-first extras: ND-07 note, Directory banners, Dock text row and gaps, Close "Not now.", exposure-2 clock offset | A, B, C | per file | 2.5 h, parallel | Each behind its own test |
| K01 | Rewrite `.kiro/steering/*` and `.kiro/specs/*` listed in the design (section 13) | Each owner for its area | `.kiro/**` | 1.5 h total | Docs match code; no appended history |
| D01 | Go or no-go on the cut list | User | none | 12:00 on 12/3 | Decision recorded in HANDOFF.md |
| S01 | Final deploy check of the live URL and `?press=1` in a private window | Parent | none | 0.5 h | Judge path works |
| S02 | Demo video under 3 minutes from the shot list in `docs/game-design.md` section 17 | User | none | 12/3 evening to 12/4 | Uploaded, no look-alike frames |
| S03 | Devpost text from `docs/kiro-notes.md` | User with assistant | none | 12/4 | Reviewed |
| S04 | Submit | User | none | by 20:00 on 12/4 | Submitted |

Totals: contract 1.5 h, agents A 4.5 h, B 5.5 h, C 4.5 h (parallel), integration 2.5 h. Wall time about 9 h. Agent hours about 17 plus 2.5 h of cut-first extras.

## Dates

| When (KST) | What |
|---|---|
| 12/2 17:00 | User answers the questions in `docs/design-v7-desktop.md` |
| 12/2 18:30 | T00 done, worktrees open |
| 12/2 18:30 to 12/3 00:30 | T01 to T18 in parallel |
| 12/3 09:00 to 11:30 | I01 to I03 |
| 12/3 12:00 | D01 go or no-go |
| 12/3 18:00 | Feature freeze. Bug fixes only |
| 12/3 evening | S01, start S02 |
| 12/4 | S02, S03, S04 by 20:00 |

## Cut order if late

1. ND-07 note. 2. Directory banners. 3. Close "Not now.". 4. Dock text row and hidden items (keep colour tokens). 5. Exposure-2 clock offset (keep 04:45 from exposure 3). 6. Back button and Notes empty-state list. 7. Window frames in later eras (keep tokens). 8. Fall back to the live build with the offer email (no-go).

## Decisions (user, 2026-12-02)

The seven decisions in the v7 brief: one desktop, apps as windows, all six desktop items plus Files and Trash, R.'s file as built, predecessor notes instead of the Staff tab, the kept features, the closed fourth wall.
