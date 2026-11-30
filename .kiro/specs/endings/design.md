# Design: endings

- `pickEnding` (game-state) sets `ending`; `phase` becomes `ending`.
- `src/data/endings.ts`: `{ missing: { letterLines, staffStatus }, home: { lines }, deadair: { transcript } }` with `{name}`, `{cat}` slots; also the archive's past transcripts.
- Missing: reuse `LetterView` in read-only mode with a slow line-by-line reveal, then `StaffTab` with the row flipped.
- Home: reuse `SendLetter` page in its "sent" state with the ending lines.
- Dead Air: reuse `Archive` with one extra transcript at the top.
- Retry button calls `store.retry()`. New shift calls `store.reset()` and clears localStorage.
