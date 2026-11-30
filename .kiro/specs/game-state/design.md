# Design: game-state

## Shape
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
  persona: Persona
  ending: 'missing' | 'home' | 'deadair' | null
  checkpoint: Snapshot     // state at the start of the current act
  log: SessionLog
}
```

## Pure functions (`src/state/rules.ts`)
- `tick(s, dtMs)`: advance clock and bar; on bar end call `airSlot`.
- `approve(s, id)`: put in slot if empty; else return `{ s, refused: true }`.
- `rejectSlot(s)`: allowed if `barLeft > 3000`.
- `airSlot(s)`: R9/R10.
- `addExposure(s, source)`: clamps 0..5; no-op in Act 1 and 4; noise capped at 2.
- `pickEnding(s, cause)`: R16.
- `retry(s)`: restore `checkpoint`, `deskCode + 1`.
- `isLoud(samples)`: VU red test; thresholds from timings.
The store calls only these. Timers: one `requestAnimationFrame` loop in the store calls `tick`.

## Property tests (fast-check)
P1. For any action list, exposure stays in 0..5 and never decreases within an attempt.
P2. For any action list, noiseExposure <= 2.
P3. Each dead air adds exactly 1 exposure.
P4. The slot never holds more than one letter.
P5. The clock never decreases within an attempt.
P6. In Acts 1 and 4, no action changes exposure.
P7. `pickEnding` follows the R16 order for every (exposure, approved4B, clock) input.
P8. `retry` returns the checkpoint except deskCode, which is +1.
P9. The act never decreases except through `retry`, which keeps it equal.
