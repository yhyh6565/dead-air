# Tasks: public-site

- [x] 1. Home page with tagline, schedule, Staff link. Test: `tests/public/public.test.tsx`.
- [x] 2. Archive with transcripts from data. Test: content lint; last lines come from data.
- [x] 3. Persona data file with defaults. Test: type check.
- [x] 4. Staff portal with per-field Confirm. Test: Continue disabled until all confirmed; name 0 or 21 chars rejected.
- [x] 5. Sign-in with ND-07. Test: sign-in sets phase to desk, act 1.
- [x] 6. URL params `press`, `act`, `exposure`. Test: `tests/state/url.test.ts`.
- [x] 7. Persona saved to localStorage. Test: `tests/state/persist.test.ts`.
- [x] 8. Narrow-screen rule. Test: `tests/shell/windows.test.tsx` (below 1100 px only the Desk shows, with the note).
- [x] 9. Radio-station chrome: dial, On air bar with Listen live, week grid, presenters, studio line, staff header. Test: `tests/public/station.test.tsx`.
