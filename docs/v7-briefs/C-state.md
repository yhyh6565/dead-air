# Brief: agent C, state, content and bridge

Branch: `feat/v7-C`, in its own git worktree, from `main` after the contract (PR #21). Time box: 6 h (task sizes sum to 5 h). Stop and report at the box. C merges first, so push early and often.

## Read first
`docs/game-design.md` (sections 5 to 9, 12, 13), `docs/design-v7-desktop.md` (sections 4, 7, 8, 9), `docs/plan.md` (T01 to T04), `.kiro/steering/copy.md`. Read `src/state/*`, `src/data/*`, `src/state/desktop.ts`, `src/data/notes.ts`, `tests/state/*`, `tests/content/content.test.ts`, `scripts/lint-content.mjs`.

## Owns (edit only these)
`src/state/{store,rules,chatFeed,era,ladder,persist,schedule,types,url,desktopBridge}.ts`; `src/data/{notes,chat,letters,staff,ladder,types,contamination,persona,lookup,fill,timings}.ts`; `scripts/**`; `tests/state/**` except the four contract tests (`desktop`, `format`, `notes.property`, `ticker`); `tests/content/**`; `tests/sim/**`. New: `tests/state/desktopBridge.test.ts`.

## Contract you must not change
`src/shell/layout.ts`, `src/state/{desktopTypes,desktop,format,ticker,notes}.ts`, and the four contract tests. In `src/data/notes.ts` you keep the shape, ids, triggers, places and banners, and fill `lines`. In `src/data/chat.ts` you keep the types (`ChatFrom` with `'K.'`, `file`, `time`). If something is wrong, stop and report the exact change you need.

## Tasks (done-when in `docs/plan.md`)
| Id | Task | Done when |
|---|---|---|
| T01 | `desktopBridge.ts`: `startDesktopBridge()` subscribes to `useGame`, runs at most once per animation frame and not while `locked`. (a) `phase` signin to desk: close `mail` and `browser`, open `desk` and `chat`, focus `desk`, `setPage('home')`, after 1.2 s `deliverNote('nd06')` (silent for `?act=N` jumps). (b) `page` from phase (public home, hr hr, signin signin, desk home, ending Missing team, Home send, Dead Air archive). (c) `deskCode` rises: `resetForShift()`. (d) `phase` ending to public: `resetAll()`. (e) build `NoteSignals` (`deadAir = log.deadAirCount`, `loud = log.noiseEvents`, `echo = echoes`, `flood = floodCount`, `wrongAired = contam.length`, `scrollUp = scrollUps`), call `notesDue(signals, new Set(Object.keys(notes)))`, `deliverNote` each; nd07 is delivered at sign-in for desk code 8 or more. (f) on `ending` close every window except `browser` after the 2.5 s silence. nd06 is delivered once. Add `tests/state/desktopBridge.test.ts` | Bridge tests pass |
| T02 | `store.ts`: `scrollUps` and `noteScrollBack()`; `retry()` keeps it; `newShift()` resets it. `url.ts` still sets only game state. Update `store.test.ts`, `v6store.test.ts`, `url.test.ts` | Existing state tests pass |
| T03 | Copy into `src/data/notes.ts` word for word from `docs/game-design.md` section 8 (lines for nd01 to nd05 and nd07; nd06 stays in `handoff.ts`). `chat.ts`: file lines for nd06 (`from: 'R.'`, `file: 'nd06'`, `time: '04:44'`, `on: 'signin'`, `deactivated: true`) and nd05 (`from: 'K.'`, `file: 'nd05'`, `time: '04:45'`, `deactivated: true`), and `C4-dana` text `Need one more.` (today `Need one more!`). `letters.ts` `A2-lastshift`: sender `Anonymous`, `kind: 'wrong'`, `rules: ['R2']`, lines "I listen to the show from a long way off." / "It is the same at the desk, I think. The lamp, the chair, the mic." (keeps R2 true) / "Keep your hands slow." (hidden: "They hear the hands before they hear you.") / "I only wanted someone to know it is lit."; remove `'staff'` from `LetterKind`. `staff.ts`: each ND-01 to ND-05 log ends `04:45 File changed.` | Copy matches the game design; content tests updated |
| T04 | `scripts/lint-content.mjs` and `tests/content/content.test.ts`: notes rules (design section 7.3: no `!`, banned words, persona names; at most one hidden line; nd01 to nd05 clock trigger at most 215; nd04 clock at most 160; unique file names; author and `forCode` chain; Team logs end with `04:45 File changed.`). Run `tests/sim/balance.test.ts` and confirm it is unchanged | Lint catches a planted bad note; balance unchanged |

Checkpoint at 12/3 00:00 KST: push `feat/v7-C` with the bridge, `scrollUps` and the notes copy.

## Tests
Run only your own: `npx vitest run tests/state tests/content tests/sim` and `npx tsc --noEmit`. Run the full `npm test` once at the end. Tests owned by A and B may fail until their code merges; do not edit them.

## Must not
Edit files you do not own. Push to `main`. Merge. Add dependencies. Change in-world copy beyond T03. Use the words player, level, game, retry, click, save, exposure, quota, segment, act or `!` in any in-world text. `useGame` must not import `useDesktop`; only the bridge watches both.

## Returns
Changed files (absolute paths), test results for your scope and the final full run, open questions, anything you could not do, one line on what you did not check.
