# Design: audio

`src/audio/engine.ts` (`createEngine`, one shared `audio`):
- One `AudioContext`, created on the first toggle press or the "Turn sound on" press.
- Bed: two detuned sine oscillators (drone) + looping white-noise buffer through a low-pass filter (static). Static gain = `noiseToGain(noise)`, set with `setTargetAtTime`. Modes: `off`, `bed` (Acts 2-3), `quiet` (Act 4), `ending`, `deadair`.
- Room tone and silence: `room` mode (Act 1) fades a low-passed noise gain (`AUDIO_ROOM_GAIN`) in; `setSilenced(true)` mutes master and refuses stings and speech. The bridge calls it from `inPre4bSilence` (Act 3, last `AUDIO_PRE4B_SILENCE_MS` of real time mapped on the clock) and lifts it before the 4B sting.
- Chime: short sine with fast decay; detune +40 cents for wrong letters.
- Stings (`sting(kind)`): `deadair`, `wrong`, `letter4b`, `loud`, plus `echo()` for the replayed click. Numbers are in `timings.ts` (`STING_*`, `ECHO_CLICK`).
- Dead air: master gain to 0 in 50 ms, back after 2 s.
- Master gain node with a hard cap (`MASTER_MAX`, `clampMaster`).
- Speech: `speechSynthesis` behind a feature check.

`src/audio/useAudioBridge.ts`: watches `useGame` and window events (`deadair:loud`, `deadair:echo`) and drives the engine. `SoundToggle.tsx`: the speaker button, inline in the menu bar. The sound sheet is `src/desk/SoundPrompt.tsx` (key `deadair.sound`).

Tests: `tests/audio/audio.test.tsx`.
