# Design: game-state

## Shape (`src/state/types.ts`)
```
State {
  phase: 'public' | 'hr' | 'signin' | 'desk' | 'ending'
  act: 0 | 1 | 2 | 3 | 4
  clock: number            // minutes after 01:00, 0..225 (225 = 04:45)
  exposure: 0..5
  noiseExposure: 0..2
  slot: LetterId | null
  barLeft: number          // ms
  inbox: LetterId[]        // top first
  aired: LetterId[]; rejected: LetterId[]
  deskCode: number         // 7, 8, ...
  persona: Persona         // { name, cat }
  ending: 'missing' | 'home' | 'deadair' | null
  checkpoint: Snapshot     // state at the start of the current act
  log: SessionLog
}
```
`useGame` (`store.ts`) adds UI state and the v6 fields: `selected`, `pending`, `stamps`, `queued`, `rejected4B`, `contam`, `gone`, `revealed`, `floodCount`, `locked`, `echoes`, `echoLines`, `scrollUps`.

## Pure functions (`src/state/rules.ts`)
- `tick(s, dtMs, wrong)`: advance clock and bar; on bar end call `airSlot`.
- `approve(s, id)` / `rejectSlot(s)` (allowed while `barLeft` > 3000) / `airSlot(s, wrong)` / `addExposure(s, source)` (clamps 0..5; no-op in Act 1 and 4; noise capped at 2).
- `pickEnding(s, cause)`, `retry(s)`, `isLoud(samples)`.
- v6: `wrongFromSlot`, `nextContaminated`, `burstShown`, `burstGone`, `floodText`, `cycleChars`, `echoPlan`.
- `src/state/notes.ts`: `triggerMet`, `notesDue`. `src/state/format.ts`: `formatClock`, `listeners`, `menuClockMin`, `preludeClock`.
The store calls only these. One `requestAnimationFrame` loop (`startTicker`) calls `tick`.

## Desktop store and bridge
`useDesktop` (`desktop.ts`) holds windows, banners, note records and R.'s file counter. `desktopBridge.ts` is the one subscriber that connects the stores (see `desktop-shell`).

## Property tests (fast-check)
P1. For any action list, exposure stays in 0..5 and never decreases within an attempt.
P2. noiseExposure <= 2.
P3. Each dead air adds exactly 1 exposure.
P4. The slot never holds more than one letter.
P5. The clock never decreases within an attempt.
P6. In Acts 1 and 4, no action changes exposure.
P7. `pickEnding` follows the R16 order for every (exposure, approved4B, clock) input.
P8. `retry` returns the checkpoint except deskCode, which is +1.
P9. The act never decreases except through `retry`, which keeps it equal.
V1 to V5 (`tests/state/v6rules.property.test.ts`): contamination order and never repeats; burst count monotonic; flood decision (at most 3, never for revealed lines, never for the 4B letter); cycle text keeps the hidden characters in order; echo plan within caps.
N1 to N8 (`tests/state/notes.property.test.ts`) and M1, M2 (`tests/state/format.test.ts`): see `predecessor-notes`.
