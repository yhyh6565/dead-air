# Spec: text-effects -- requirements (EARS)

Source: docs/game-design.md v7, sections 5, 10, 15. Code: `src/effects/`.

R1. The system shall change text only in lines marked as hidden-text lines (letters, notes, mail from M., R.'s comments). All other text shall never react.
R2. While the cursor is over a hidden-text line (RevealLine), the system shall show the hidden text only in the part under the cursor, inside any window.
R3. When the cursor leaves the line, the system shall restore the surface text within 150 ms.
R4. When a hidden-text line gets keyboard focus, the system shall show the whole hidden text, so the game is playable without a mouse.
R5. When the hidden text is first shown, the effect shall call onReveal once (for the log and the flood rule).
R6. While the desk is loud (`--noise` above the red level), BreakText shall break the visible letter text. The break shall grow with noise.
R7. When noise falls below amber, the system shall restore the text within 300 ms.
R8. The system shall break at most 200 letters at once.
R9. The system shall write cursor and noise values to CSS variables and shall not re-render React per pointer event. `--noise` shall be written in steps of 0.1.
R10. Where the user prefers reduced motion, each effect shall swap text instantly and shall not drift or shake.
R11. The native cursor shall stay visible on every effect.
R12. Hidden-text lines shall show no cue. The hidden words appear only inside a small spotlight circle (about 3.5 rem) at the cursor, in the letter's own ink; the rest of the line keeps its surface words.
R13. Each effect shall accept props: `surface`, `hidden`, `onReveal`, `id`.
R14. The screen flood shall clone the whole desktop (`[data-desktop]`), fill its text nodes (at most 2,500) with the hidden line, then restore it. The clone shall not include the banner layer. The real DOM shall never be touched. Reduced motion: one swap, held 2 s.
R15. While the mic is red, the loud shake shall move the window layer and the ON AIR light shall flicker. Under reduced motion neither shall move.
