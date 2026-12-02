# Tech rules

- Vite + React + TypeScript (strict). Zustand stores. CSS custom properties, masks, clip-path for effects. System fonts only. No image, audio or font files: CSS, inline SVG and Web Audio.
- Canvas/WebGL only if clearly worth it. None is used today.
- Node 24 everywhere (`.nvmrc`; CI reads it). Vitest 5 does not run on Node 20.
- Deploy: GitHub Pages via `.github/workflows/deploy.yml` on push to `main`. Site URL: https://yhyh6565.github.io/dead-air/ -- so Vite `base` must be `/dead-air/`. The workflow runs `npm test` before `npm run build`; a failing test blocks the deploy.
- Everything runs in the browser. No webcam. No server handling of player input. Persona fields stay in memory and localStorage.

## State
- Two stores. `useGame` (`src/state/store.ts`) holds the shift: phase, act, clock, exposure, slot, inbox, v6 mechanics. `useDesktop` (`src/state/desktop.ts`) holds the desktop: open windows, stacking, banners, note records, R.'s file counter, Browser page, Files folder.
- `useDesktop` reads `useGame` and never writes to it. `useGame` never imports `useDesktop`. The only file that watches both is `src/state/desktopBridge.ts` (one subscriber, at most once per animation frame, idle while the desk is locked).
- Game rules are pure functions in `src/state/rules.ts`. Note unlock rules are the pure `notesDue` in `src/state/notes.ts`. Stores only call them.
- One requestAnimationFrame loop drives the shift clock: `startTicker()` in `src/state/ticker.ts`. Callers share it; none starts its own.

## Desktop
- Windows are fixed: no dragging, no resizing. Positions come from `LAYOUT` in `src/shell/layout.ts` (percent of the stage). Stacking is `z-index` from `useDesktop.z`; DOM order stays desk, chat, notes, mail, files, browser so tab order never changes.
- Era tokens live on the desktop root: `[data-desktop][data-era="0..3"]`. Shell classes (`menubar`, `dock`, `wframe`, `banner`, `wallpaper`) are styled in `src/shell/era.css`; each app styles its own classes with tokens only.
- `backdrop-filter` only on the menu bar and Dock, only in the first era.
- The screen flood clones `[data-desktop]` and skips the banner layer. A test caps its text nodes at 2,500.
- A window fully covered by another is `inert`. A window that receives focus comes forward.

## Effects and sound
- Pointer and scroll handlers write CSS variables. No React re-render per mouse move. `--noise` is written in steps of 0.1.
- Pool DOM nodes for trails. Target 60 fps on a mid laptop with Desk, Chat, Notes and Browser open.
- Effects are reusable components. Props: surface text, hidden text, onReveal. Each has a prefers-reduced-motion fallback (instant swap, no drift, no auto-scroll, no era break).
- All in-world content (letters, chat, notes, handoff doc, logs, persona defaults, timings) lives in `src/data/`. Interface words (labels) live next to their components in `labels.ts` files. Never in-world text in components.
- Sound: Web Audio only, generated in code. Off until the player chooses on the sound sheet (a click is required by browsers). Voice via Web Speech API is allowed.

## Tests and process
- Vitest + fast-check for rules (exposure never down within a run, dead air exactly +1, noise exposure at most 2, slot holds at most one letter, clock never goes back, ending order, note unlocks, window order, R.'s file counter, menu clock). jsdom component tests for shell, apps, desk, endings, accessibility (axe, every era).
- Content lint runs inside `npm test` (`tests/content`) and reads the rules in `.kiro/steering/copy.md` and `.kiro/specs/desk/requirements.md` (R12-R16).
- Never commit secrets. License: MIT.
- `/.kiro` is committed. Never add it to .gitignore.
- Parallel agents work in separate git worktrees with exclusive file ownership; the parent writes the shared contract first.
- Plan changes: write "plan X -> Y, because Z" and ask. Do not add features silently.
