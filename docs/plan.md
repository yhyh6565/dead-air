# Build plan v7 (2026-12-02 to 2026-12-04)

Goal: ship the desktop version of Dead Air (`docs/game-design.md`) and keep `?press=1` working. Everything in the design is built; nothing is cut in advance.
Technical design, contract, ownership and risks: `docs/design-v7-desktop.md`. Agent briefs: `docs/v7-briefs/`.
Deadline: submit 2026-12-04 20:00 KST. Hard limit 2026-12-05 07:00 KST. Feature freeze 2026-12-03 18:00 KST.

## Agents and ownership

Three agents work in separate git worktrees (`feat/v7-A`, `feat/v7-B`, `feat/v7-C`). Each file has exactly one owner (full table in `docs/design-v7-desktop.md` section 11.2). The parent writes the contract first and integrates.

| Agent | Owns | Hours |
|---|---|---|
| Parent | Contract (types, layout, desktop store, format, ticker, notes rule, stubs, briefs), merge, seams, final checks | 3 + 2.5 + 1.75 + 0.5 |
| A shell | `src/shell/**`, `src/App.tsx`, `src/main.tsx`, `src/ui/{tokens,base}.css`, `src/effects/**`, `src/audio/**`, `src/desk/SoundPrompt.tsx`, `tests/{shell,effects,audio,a11y}/**`, `tests/desk/era.test.tsx`, `tests/smoke.test.ts` | 8.25 |
| B apps | `src/apps/**`, `src/desk/{Desk,Chat,HandoffDoc,Inbox,LetterView,Slot,labels,desk.css,era.css}`, `src/public/**`, `src/endings/**`, `src/ui/{Wordmark,NightWindow}.tsx`, `src/data/{offer,endings,handoff,site}.ts`, `tests/{apps,public,endings}/**`, four `tests/desk` files; deletes TopBar, StaffTab, scrollBack | 9 |
| C state and content | `src/state/{store,rules,chatFeed,era,ladder,persist,schedule,types,url,desktopBridge}.ts`, `src/data/{notes,chat,letters,staff,ladder,types,contamination,persona,lookup,fill,timings}.ts`, `scripts/**`, `tests/{state,content,sim}/**` (not the four contract tests) | 5 |

Merge order: C, then A, then B.

## Tasks

| Id | Task | Owner | Files | Size | Done when |
|---|---|---|---|---|---|
| T00 | Contract: types (`NoteId`, `Banner.page`, `Banner.note`, `ChatLine.file`, `ChatFrom 'K.'`), `layout.ts`, real `useDesktop` with W1, H1 and banner tests, `format.ts`, `ticker.ts`, `notes.ts` with `notesDue` and N1 to N8, `NOTES` metadata, empty stubs, briefs | Parent | `src/shell/layout.ts`, `src/state/{desktopTypes,desktop,format,ticker,notes}.ts`, `src/data/{notes,chat}.ts` (types), stubs, `tests/state/{desktop,format,notes.property,ticker}.test.ts`, `docs/v7-briefs/*` | 3 h | `npm test`, `tsc --noEmit`, `npm run build` pass; merged to `main` by 12/2 20:00 |
| T01 | Bridge: sign-in opens Desk and Chat and delivers nd06 once, page from phase, retry and newShift resets, notes delivery from signals, ending closes windows | C | `src/state/desktopBridge.ts`, `tests/state/desktopBridge.test.ts` | 1.5 h | Bridge tests pass |
| T02 | Store: `scrollUps`, `noteScrollBack`, retry and newShift behaviour; `url.ts` still sets only game state | C | `src/state/{store,url}.ts`, `tests/state/{store,v6store,url}.test.ts` | 1 h | Existing state tests pass with the new field |
| T03 | Copy: five notes plus ND-07 into `notes.ts`; K. and R. chat file lines; `Need one more.` (was `!`); Canal Row letter (`Anonymous`, `kind: 'wrong'`, desk line keeps R2) and remove `'staff'` from `LetterKind`; Team logs end `04:45 File changed.` | C | `src/data/{notes,chat,letters,staff,types}.ts` | 1.25 h | Copy matches `docs/game-design.md` section 8 word for word |
| T04 | Content lint and tests: notes rules (7.3), banned words, hidden-line count, nd04 clock at most 160; run the balance sim | C | `scripts/lint-content.mjs`, `tests/content/content.test.ts`, `tests/sim/balance.test.ts` | 1.25 h | Lint catches a planted bad note; balance unchanged |
| T05 | Desktop root: attributes, `startTicker()`, `useNoise`, era break hook, skip link, wallpaper; tokens and shell rules in `src/shell/era.css`; `main.tsx` starts the bridge | A | `src/shell/{Desktop,useEraBreak,Wallpaper}.tsx`, `src/shell/era.css`, `src/App.tsx`, `src/main.tsx` | 1 h | App renders; four eras change tokens on the root |
| T07 | Menu bar: logo, "Night Signal", app name, labels, mic meter, ON AIR, listeners, sound, desk code, menu clock (prelude and two-clock rule) | A | `src/shell/MenuBar.tsx` | 1 h | Menu clock follows `menuClockMin`; echo and noise tests pass on new selectors |
| T08 | Dock: seven items, dimmed before sign-in, roving tabindex, badges, dots, SVG icons | A | `src/shell/{Dock,icons}.tsx`, `tests/shell/dock.test.tsx` | 1 h | Keyboard order the same in four eras; Files and Trash visible in era 3 |
| T09 | Window frame and layer: fixed layouts, title bar, three round buttons (Close real, two decorative), `focus-within` raise, covered windows `inert`, Escape, F6, "Not now." | A | `src/shell/{WindowFrame,WindowLayer}.tsx`, `tests/shell/windows.test.tsx` | 1.5 h | Fixed DOM order; covered window inert |
| T10 | Banner host (waits on `useGame.locked`), sound sheet, flood root retarget and node cap test, effects selectors, `--noise` in 0.1 steps | A | `src/shell/BannerHost.tsx`, `src/effects/**`, `src/desk/SoundPrompt.tsx`, `tests/shell/banner.test.tsx`, `tests/effects/**` | 1.25 h | Flood fills menu bar and Dock; node cap passes with Desk, Chat, Notes and Browser open |
| T11 | Era surfaces for menu bar, Dock (strip, text row, Mail and Browser hidden in 1974), wallpaper, window frames; axe loop over eras and windows; `judge.test.tsx` | A | `src/shell/era.css`, `tests/a11y/a11y.test.tsx`, `tests/desk/era.test.tsx`, `tests/shell/judge.test.tsx` | 2.5 h | Axe clean in four eras; screenshots per window |
| T12 | MailApp: offer email (moved), plain text link during the shift, M.'s mail, unread badge | B | `src/apps/MailApp.tsx`, `tests/apps/mail.test.tsx`, `tests/public/offer.test.tsx` | 0.75 h | Offer copy unchanged |
| T13 | BrowserApp: address bar, pages (Home, Archive, Send, HR, Sign-in), scroll container, page from `useDesktop.page`, home during the shift | B | `src/apps/BrowserApp.tsx`, `src/public/**`, `tests/public/public.test.tsx`, `tests/apps/browser.test.tsx` | 2.5 h | Judge path through HR and sign-in works; Desk and Chat open at sign-in |
| T14 | Team page (from StaffTab), Team link rule, colleagues once gone; delete StaffTab | B | `src/apps/TeamPage.tsx`, `tests/desk/contamination.test.tsx` | 0.75 h | Six Missing rows; Dana and Theo appear after deactivation |
| T15 | FilesApp: Downloads and Trash lists, empty states, badges, nd04 in Trash, nd06 moves on the third close, nd07 | B | `src/apps/FilesApp.tsx`, `tests/apps/files.test.tsx` | 1.25 h | Tests pass |
| T16 | NotesApp: R.'s doc and `NoteView` with spotlight reveal; "No file."; refusal while R.'s is shown | B | `src/apps/NotesApp.tsx`, `src/desk/HandoffDoc.tsx`, `tests/apps/notes.test.tsx` | 1.5 h | H1 end to end |
| T17 | Chat `FileCard` for ChatLine.file; Desk slimmed (shift clock header, no top bar, no panels, `startTicker()`); Inbox calls `noteScrollBack`; `.desk-*` era rules; delete TopBar and scrollBack and `listeners.test.tsx` | B | `src/desk/**`, `src/ui/{Wordmark,NightWindow}.tsx`, `tests/desk/{desk,panels,inbox}.test.tsx` | 1.5 h | Existing mechanic tests pass |
| T18 | Endings inside the Browser after the silence; `data/{offer,endings,handoff,site}.ts` follow the new frame | B | `src/endings/**`, `src/data/{offer,endings,handoff,site}.ts`, `tests/endings/endings.test.tsx` | 1 h | Three endings reachable |
| I01 | Merge C, A, B; fix seams; `.kiro` agent file lists | Parent | all | 2.5 h | `npm test`, `tsc --noEmit`, `npm run build` pass |
| I02 | qa-player: one run per ending, reduced motion run, keyboard run, "read a note while R.'s page is open" run | Parent and qa-player | none | 1 h | No stuck state; `?press=1` shows Desk and Chat only |
| I03 | 60 fps check with Desk, Chat, Notes and Browser open and a flood; era screenshots per window | Parent | none | 0.75 h | No long frames in a 30 s trace |
| K01 | Rewrite `.kiro/steering/*` and `.kiro/specs/*` listed in the design (section 13) | Each owner for its area | `.kiro/**` | 1.5 h total | Docs match code; no appended history |
| S01 | Final deploy check of the live URL and `?press=1` in a private window | Parent | none | 0.5 h | Judge path works |
| S02 | Demo video under 3 minutes from `docs/game-design.md` section 17 | User | none | 12/3 evening to 12/4 | Uploaded; no look-alike frames |
| S03 | Devpost text from `docs/kiro-notes.md` | User with assistant | none | 12/4 | Reviewed |
| S04 | Submit | User | none | by 20:00 on 12/4 | Submitted |

Totals. Agents: A 8.25 h, B 9 h, C 5 h = 22.25 h. Parent: 3 + 2.5 + 1.75 + 0.5 = 7.75 h. `.kiro` rewrite 1.5 h. About 31.5 agent-hours in all. Critical path: contract 3 h + agent B 9 h + integration 2.5 h = 14.5 h.

## Schedule (KST)

| When | What |
|---|---|
| 12/2 now to 20:00 | T00: contract and briefs on `main` |
| 12/2 20:00 | Agents A, B, C start in their worktrees |
| 12/3 00:00 | Mid-check: A and B each push a branch where Desk and Chat run inside window frames; C pushes the bridge and notes data. Fail: submit the live v6 build and stop v7 |
| 12/3 morning | I01 to I03 |
| 12/3 18:00 | Feature freeze. Bug fixes only |
| 12/3 evening | S01, start S02, K01 |
| 12/4 | S02, S03, S04 by 20:00 |

## Fallback

No cuts are planned. The only fallback is to submit the live v6 build (offer email first, `?press=1` working) if the 12/3 00:00 check fails or the 12/3 18:00 freeze arrives with a failing build.

## Decisions (user, 2026-12-02)

The seven decisions in the v7 brief, and the rulings in `docs/design-v7-desktop.md`: build everything; "Night Signal Workstation" with menu title "Night Signal"; no pause while reading notes; the 04:45 menu clock with M.'s note on exposure 2; ND-07 keeps a note for the next desk that gives no rule and no answer.
