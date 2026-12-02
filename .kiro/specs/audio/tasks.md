# Tasks: audio

- [x] 1. Toggle in the menu bar, off by default, keyboard reachable. Test: `tests/audio/audio.test.tsx`; no audio context before the action.
- [x] 2. Engine with bed. Test: noise-to-gain function is monotonic and capped (fast-check).
- [x] 3. Chime and detuned chime. Test: called once per aired letter.
- [x] 4. Dead-air silence. Test: gain is 0 within 100 ms, back after 2 s.
- [x] 5. Stings: dead air, wrong letter, 4B letter, loud, echo click. Test: capped by MASTER_MAX.
- [x] 6. Ending fade; Dead Air stays silent. Test: gain 0 on ending.
- [x] 7. Speech with fallback. Test: no error when `speechSynthesis` is missing.
- [x] 8. Sound sheet at the first desk sign-in. Test: choice stored once.
- [x] 9. Full playthrough with sound off. Test: qa-player agent run.
