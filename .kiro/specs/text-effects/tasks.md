# Tasks: text-effects

- [x] 1. `usePointerVars`. Test: sets `--mx`, `--my`; React render count stays 1 after 100 moves.
- [x] 2. `useReducedMotion` and instant-swap fallback. Test: with the media query on, text swaps with no transition.
- [x] 3. `RevealLine` (hover mask, focus full, onReveal once). Test: Playwright shot shows hidden text only inside the circle; reverts on leave; Tab shows it.
- [ ] 4. `BreakText` from `--noise`. Test: at most 200 broken letters; restores below amber.
- [ ] 5. `Spotlight` (optional). Test: Playwright shot.
- [ ] 6. Hook: reduced-motion check passes on every file in `src/effects/`.
