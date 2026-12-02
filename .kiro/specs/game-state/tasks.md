# Tasks: game-state

- [x] 1. Scaffold Vite + React + TS, Vitest, fast-check, Zustand. Test: `npm test` runs.
- [x] 2. `timings.ts` with all numbers. Test: type check.
- [x] 3. `addExposure`. Test: P1, P2, P6.
- [x] 4. `tick` and clock-to-act mapping. Test: P5, P9; act boundaries at 02:00, 03:00, 04:30.
- [x] 5. Slot: `approve`, `rejectSlot`, `airSlot`. Test: P3, P4; reject refused within 3 s.
- [x] 6. `isLoud`. Test: normal hover speed never loud; 1.5 s over threshold is loud.
- [x] 7. `pickEnding`. Test: P7.
- [x] 8. Checkpoint and `retry`. Test: P8.
- [x] 9. Zustand store wiring with one shared rAF loop (`startTicker`). Test: `tests/state/ticker.test.ts`; store calls rules only.
- [x] 10. Session log. Test: counts never negative.
- [x] 11. v6 mechanics: contamination, flood, echo. Test: `tests/state/v6rules.property.test.ts`, `v6store.test.ts`.
- [x] 12. `scrollUps` counter; kept on retry, reset on new shift. Test: `tests/state/store.test.ts`.
- [x] 13. `notesDue` and `menuClockMin` as pure rules. Test: `notes.property.test.ts`, `format.test.ts`.
- [x] 14. Balance simulation (careful, rushed, reckless players). Test: `tests/sim/balance.test.ts`.
