# Design: endings

- `pickEnding` (game-state) sets `ending`; `phase` becomes `ending`.
- The bridge sets the Browser page from the ending (Missing: `team`, Home: `send`, Dead Air: `archive`) and, 2.5 s later, closes every window except the Browser. `BrowserApp` renders `EndingScreen` while `phase === 'ending'`.
- `src/data/endings.ts`: `{ missing: { staffStatus, continueLabel }, home: { lines, newShiftLabel }, deadair: { transcript, newShiftLabel } }` with `{name}`, `{cat}`, `{desk}` slots; also the archive's past transcripts.
- Missing: the aired letter is read line by line, then `TeamPage` with `ending` (the row flips) and `NextDesk` (calls `retry()`).
- Home: the Send-a-letter page in its sent state with the ending lines.
- Dead Air: the Archive with one extra transcript at the top.
- "Start a new shift" calls `newShift()`; the bridge resets the desktop when the phase returns to `public`, and Desktop opens Mail.
- Tests: `tests/endings/endings.test.tsx`, `tests/state/desktopBridge.test.ts`.
