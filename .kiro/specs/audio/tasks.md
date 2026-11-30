# Tasks: audio

- [ ] 1. Toggle, off by default, keyboard reachable. Test: Playwright, no audio context before the action.
- [ ] 2. Engine with bed. Test: noise-to-gain function is monotonic and capped (fast-check).
- [ ] 3. Chime and detuned chime. Test: called once per aired letter.
- [ ] 4. Dead-air silence. Test: gain is 0 within 100 ms, back after 2 s.
- [ ] 5. Waveform from analyser. Test: no React re-render per frame.
- [ ] 6. Ending fade; Dead Air stays silent. Test: gain 0 on ending.
- [ ] 7. Speech with fallback. Test: no error when `speechSynthesis` is missing.
- [ ] 8. Full playthrough with sound off. Test: qa-player agent run.
