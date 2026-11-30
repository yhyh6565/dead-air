# Tasks: game-state

- [x] 1. Scaffold Vite + React + TS, Vitest, fast-check, Zustand. Test: `npm test` runs.
- [ ] 2. `timings.ts` with all numbers from game-design.md v5. Test: type check.
- [ ] 3. `addExposure`. Test: P1, P2, P6.
- [ ] 4. `tick` and clock-to-act mapping. Test: P5, P9; act boundaries at 02:00, 03:00, 04:30.
- [ ] 5. Slot: `approve`, `rejectSlot`, `airSlot`. Test: P3, P4; reject refused within 3 s.
- [ ] 6. `isLoud`. Test: normal hover speed never loud; 1.5 s over threshold is loud.
- [ ] 7. `pickEnding`. Test: P7.
- [ ] 8. Checkpoint and `retry`. Test: P8.
- [ ] 9. Zustand store wiring with one rAF loop. Test: store calls rules only (no logic in store).
- [ ] 10. Session log. Test: counts never negative.
