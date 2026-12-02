# Tasks: text-effects

- [x] 1. `usePointerVars`. Test: sets `--mx`, `--my`; React render count stays 1 after 100 moves.
- [x] 2. `useReducedMotion` and instant-swap fallback. Test: with the media query on, text swaps with no transition.
- [x] 3. `RevealLine` (spotlight at the cursor, focus full, onReveal once). Test: `tests/effects/effects.test.tsx`.
- [x] 4. `BreakText` from `--noise`. Test: at most 200 broken letters; restores below amber.
- [x] 5. `useNoise` with amber lead, red spells, echo replay. Test: `tests/effects/noise.test.tsx`, `echo.test.tsx`.
- [x] 6. Screen flood on the desktop clone with a node cap. Test: `tests/effects/flood.test.tsx`, `floodNodes.test.tsx`.
- [x] 7. Hook: reduced-motion check passes on every file in `src/effects/` and `src/shell/`.
