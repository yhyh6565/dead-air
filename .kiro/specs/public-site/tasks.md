# Tasks: public-site

- [ ] 1. Home page with tagline, schedule, Staff link. Test: Playwright screenshot; keyboard reaches Staff link.
- [ ] 2. Archive with 3 transcripts from data. Test: content lint passes; last lines come from data.
- [ ] 3. Persona data file with defaults. Test: type check; lint finds every field id.
- [ ] 4. HR portal with per-field Confirm. Test: Continue disabled until all confirmed; name 0 or 21 chars rejected.
- [ ] 5. Sign-in with ND-07. Test: sign-in sets phase to desk, act 1.
- [x] 6. URL params `press`, `act`, `exposure`. Test: `?press=1` starts Act 1 with defaults; out-of-range values are ignored.
- [x] 7. Persona saved to localStorage. Test: reload keeps persona.
- [ ] 8. Narrow-screen note. Test: Playwright at 600 px shows note and does not overflow.
