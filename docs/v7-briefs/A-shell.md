# Brief: agent A, desktop shell

Branch: `feat/v7-A`, in its own git worktree, from `main` after the contract (PR #21). Time box: 9 h (task sizes sum to 8.25 h). Stop and report at the box.

## Read first
`docs/game-design.md` (sections 3, 9, 10, 13, 15, 16), `docs/design-v7-desktop.md` (sections 2, 3, 4, 6, 8, 9, 10, 12), `docs/plan.md` (T05 to T11), `.kiro/steering/{copy,tech}.md`, `/Users/yeonhee/.kiro/crew/workspace/design-skills/frontend-design.md`. Look at `src/desk/era.css`, `src/desk/TopBar.tsx`, `src/desk/Desk.tsx`, `src/effects/*`, `src/audio/SoundToggle.tsx`.

## Owns (edit only these)
`src/shell/**` except `src/shell/layout.ts`; new `src/shell/era.css` and `src/shell/shell.css`; `src/App.tsx`; `src/main.tsx`; `src/ui/tokens.css`, `src/ui/base.css`, `src/ui/TokenPreview.tsx`; `src/effects/**`; `src/audio/**`; `src/desk/SoundPrompt.tsx`; `tests/shell/**`, `tests/effects/**`, `tests/audio/**`, `tests/a11y/**`, `tests/desk/era.test.tsx`, `tests/smoke.test.ts`.

## Contract you must not change
`src/shell/layout.ts`, `src/state/{desktopTypes,desktop,format,ticker,notes}.ts`, `src/data/notes.ts` (shape), `src/data/chat.ts` (types), the tests for these. If one is wrong, stop and report the exact change you need.
You use: `useDesktop` (open, z, refused, banners, notes), `LAYOUT`, `coveredWindows`, `SMALL_SCREEN_PX`, `formatClock`, `listeners`, `menuClockMin`, `preludeClock`, `startTicker`, `eraFor`, `ERA_GLITCH_MS`. Names in `docs/design-v7-desktop.md` section 12 are fixed.

## Tasks (done-when in `docs/plan.md`)
| Id | Task | Done when |
|---|---|---|
| T05 | `Desktop.tsx`: root `<div className="desktop" data-desktop data-era data-glitch>`, `startTicker()`, `useNoise()`, skip link, era crush filter, `useEraBreak`, `Wallpaper`. Tokens and shell rules in `src/shell/era.css`. `App.tsx` renders `Desktop` with the windows in fixed DOM order. `main.tsx` calls `startDesktopBridge()` | App renders; four eras change tokens on the root |
| T07 | `MenuBar.tsx`: logo, "Night Signal", focused app name, File/View/Help labels, mic meter, ON AIR (off before 02:00), listeners (from 02:00), sound toggle inline, desk code, menu clock (`preludeClock` before sign-in, `menuClockMin` after) | Clock follows the rules; echo and noise tests pass on new selectors |
| T08 | `Dock.tsx` and `icons.tsx`: seven items (Mail, Browser, Desk, Chat, Notes, divider, Files, Trash), `role="toolbar"`, roving tabindex, arrows, running dots, badges (Mail unread, Chat unread, Files new files, Trash full). Before sign-in Desk, Chat, Notes, Files and Trash are dimmed and `aria-disabled` | Order identical in four eras; Files and Trash visible in era 3 |
| T09 | `WindowFrame.tsx`, `WindowLayer.tsx`: fixed layout from `LAYOUT` (`pre` before sign-in, `shift` after), title bar, three round buttons (Close is a button; two are `span aria-hidden`), "Not now." on refusal (live region, 1.5 s), `focus-within` raises the window, windows from `coveredWindows` get `inert`, Escape closes the focused window (not Desk) and returns focus to its Dock icon, F6 cycles windows, below `SMALL_SCREEN_PX` only Desk shows with the note | Fixed DOM order; covered window inert |
| T10 | `BannerHost.tsx`: one banner, 6 s (10 s reduced motion), press brings the target forward (folder or page from the banner), never takes focus, waits while `useGame.locked`. `SoundPrompt` as a sheet. Flood root becomes `[data-desktop]`, banner layer skipped; node cap test with Desk, Chat, Notes, Browser (Archive) open (clone three windows if over 2,500). Rename effects selectors to `.menubar__onair`, shake `.window-layer`. `useNoise` writes `--noise` in steps of 0.1 | Flood fills menu bar and Dock; cap test passes |
| T11 | Era surfaces: menu bar, Dock (1998 strip, 1986 text row, 1974 hides Mail and Browser, back on hover, focus and spotlight), wallpaper (era 3 inline SVG of a lit window), window frames and buttons. Axe loop over four eras and every window, `judge.test.tsx` for the three paths in design section 8 | Axe clean; screenshots per window per era |

CSS rule: you write CSS only for classes you create (`menubar__`, `dock__`, `wframe__`, `banner__`, `wallpaper`, root). Do not edit `.desk-*` or `.pub-*` rules; agent B owns them. Move the token blocks out of `src/desk/era.css` by copying them to `src/shell/era.css` under `.desktop[data-era]`; B deletes them from the old file. Use tokens only. Blur only on the menu bar and Dock in the first era. System fonts, no image or font files.
Checkpoint at 12/3 00:00 KST: push `feat/v7-A` with Desk and Chat visible inside window frames on the desktop (stub app windows are fine).

## Tests
Run only your own: `npx vitest run tests/shell tests/effects tests/audio tests/a11y tests/desk/era.test.tsx tests/smoke.test.ts` and `npx tsc --noEmit`. Run the full `npm test` once at the end. Tests owned by others may fail while their code is not merged; do not edit them.

## Must not
Edit files you do not own. Push to `main`. Merge. Add dependencies. Change in-world copy. Use the words player, level, game, retry, click, save, exposure, quota, segment, act or `!` in any in-world text, and any Apple logo, icon, font or the name macOS.

## Returns
Changed files (absolute paths), test results for your scope and the final full run, open questions, anything you could not do, one line on what you did not check.
