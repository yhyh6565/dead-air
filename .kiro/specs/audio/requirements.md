# Spec: audio -- requirements (EARS)

R1. The system shall make all sound in the browser with Web Audio. It shall load no audio files.
R2. When the page loads, the system shall have sound off.
R3. The system shall show a sound toggle on every screen, reachable by keyboard, with a text label.
R4. When the player turns sound on, the system shall start the audio context from that action.
R5. While on air and sound is on, the system shall play a quiet broadcast bed (low drone and soft static).
R6. While the desk is loud, the static shall rise with `--noise`.
R7. When a letter is aired, the system shall play a short on-air chime; when a wrong letter is aired, the chime shall be slightly detuned.
R8. When dead air happens, the system shall drop the bed to silence for 2 s, then resume.
R9. When the ending starts, the system shall fade to silence. The Dead Air ending shall stay silent.
R10. In Act 4 the system may read the 4B letter's last line with the Web Speech API. If speech is not available, then the system shall show text only.
R11. The game shall be fully playable with sound off.
R12. Master volume shall never exceed the safe limit in `timings.ts`.
