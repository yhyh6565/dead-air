# Design: audio

`src/audio/engine.ts`:
- One `AudioContext`, created on the first toggle action.
- Bed: two detuned sine oscillators (drone) + looping white-noise buffer through a low-pass filter (static). Static gain = f(noise), set with `setTargetAtTime`.
- Chime: short sine with fast decay; detune +40 cents for wrong letters.
- Dead air: master gain to 0 in 50 ms, back after 2 s.
- Master gain node with a hard cap from timings.
- `AnalyserNode` on master drives the waveform in the top bar through a CSS variable or canvas, no React state.
- Speech: `speechSynthesis` behind a feature check.
