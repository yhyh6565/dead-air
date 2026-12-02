# Tasks: endings

- [x] 1. `endings.ts` with templates and past transcripts. Test: content lint (slots exist, no banned words).
- [x] 2. Missing ending (letter read, Team row flips). Test: `tests/endings/endings.test.tsx` from `?act=4`, approve.
- [x] 3. Home ending. Test: `?act=4&exposure=3`, reject, sign out; text uses persona.
- [x] 4. Dead Air ending. Test: `?act=4&exposure=0`, reject, sign out; silence; transcript lines.
- [x] 5. Retry from Missing. Test: desk code +1; same act start; Act 0 skipped.
- [x] 6. New shift. Test: localStorage cleared; Mail window shown.
- [x] 7. Windows close and the Browser opens after 2.5 s. Test: `tests/state/desktopBridge.test.ts`.
- [x] 8. Copy pass by the copywriter agent. Test: copy.md rules pass.
