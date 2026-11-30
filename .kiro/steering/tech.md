# Tech rules

- Vite + React + TypeScript (strict). One Zustand store. CSS custom properties, masks, clip-path for effects.
- Canvas/WebGL only if clearly worth it (VU and waveform may use a small canvas).
- Node 24 everywhere (`.nvmrc`; CI reads it). Vitest 5 does not run on Node 20.
- Deploy: GitHub Pages via `.github/workflows/deploy.yml` on push to `main`. Site URL: https://yhyh6565.github.io/dead-air/ -- so Vite `base` must be `/dead-air/`. The workflow runs `npm test` before `npm run build`; a failing test blocks the deploy.
- Everything runs in the browser. No webcam. No server handling of player input. Persona fields stay in memory and localStorage.
- Pointer and scroll handlers write CSS variables. No React re-render per mouse move.
- Pool DOM nodes for trails. Target 60 fps on a mid laptop.
- Effects are reusable components. Props: surface text, hidden text, onReveal. Each has a prefers-reduced-motion fallback (instant swap, no drift, no auto-scroll).
- All in-world content (letters, chat, handoff doc, logs, persona defaults, timings) lives in `src/data/`. Never in components.
- Game rules are pure functions in `src/state/rules.ts`. The store only calls them.
- Sound: Web Audio only, generated in code. Off until the player chooses on the sign-in sound card (a click is required by browsers). Voice via Web Speech API is allowed.
- Tests: Vitest + fast-check for state rules (exposure 0-5 and never down within a run, dead air exactly +1, noise exposure at most 2, slot holds at most one letter, clock never goes back, ending order).
- Never commit secrets. License: MIT.
- `/.kiro` is committed. Never add it to .gitignore.
- Plan changes: write "plan X -> Y, because Z" and ask. Do not add features silently.
