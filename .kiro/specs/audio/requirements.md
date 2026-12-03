# Spec: audio -- requirements (EARS)

Source: docs/game-design.md v7, sections 15 and 16. Code: `src/audio/`, `src/desk/SoundPrompt.tsx`.

R1. The system shall make all sound in the browser with Web Audio. It shall load no audio files.
R2. When the page loads, the system shall have sound off, and sound shall stay off until the reader chooses. The first time the desk opens (Act 1), the system shall show a sheet under the menu bar, "This shift is easier with headphones.", with two buttons, "Turn sound on" and "Keep it quiet". When the reader presses "Turn sound on", the system shall enable audio from that press. The system shall store the choice in localStorage and shall not ask again. The sound toggle shall keep working.
R3. The system shall show a sound toggle in the menu bar (and a small fixed button where there is no menu bar), reachable by keyboard, with a text label.
R4. When the reader turns sound on, the system shall start the audio context from that action.
R5. While on air and sound is on, the system shall play a quiet broadcast bed (low drone and soft static). In Act 1, with sound on, it shall play only a very quiet room tone (low-passed noise, Web Audio, no oscillator).
R5a. For the last 8 s of Act 3 (real time), right before the 4B letter appears, the system shall mute all game audio (master, stings, speech). The menu-bar clock keeps running. Reduced motion does not affect audio.
R6. While the desk is loud, the static shall rise with `--noise`.
R7. When a letter is aired, the system shall play a short on-air chime; when a wrong letter is aired, the chime shall be slightly detuned.
R8. When dead air happens, the system shall drop the bed to silence for 2 s, then resume.
R9. When the ending starts, the system shall fade to silence. The Dead Air ending shall stay silent.
R10. In Act 4 the system may read the 4B letter's last line with the Web Speech API. If speech is not available, then the system shall show text only.
R11. The game shall be fully playable with sound off.
R12. Master volume shall never exceed the safe limit in `timings.ts`.
R13. When dead air happens, the system shall play a 1 s low detuned drop (two sines gliding from 150 Hz to 38 Hz, 35 cents apart) before the silence.
R14. When a wrong letter is aired, the system shall play a soft, dissonant chord (220, 233 and 311 Hz) under the chime.
R15. When the 4B letter appears, the system shall play one distant low tone (73 Hz) and a short swell of band-passed static.
R16. When the window event `deadair:loud` is dispatched, the system shall play a short double thump, like a heartbeat.
R17. When the window event `deadair:echo` is dispatched, the system shall play a short radio-filtered click.
R18. While sound is off, or while an ending plays, the stings shall be silent. No sting shall exceed MASTER_MAX. Reduced motion shall not change audio.
