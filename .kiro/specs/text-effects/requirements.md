# Spec: text-effects -- requirements (EARS)

Source: docs/game-design.md v5, "Feature map".

R1. The system shall change text only in lines marked as hidden-text lines. All other text shall never react.
R2. While the cursor is over a hidden-text line (RevealLine), the system shall show the hidden text only in the part under the cursor.
R3. When the cursor leaves the line, the system shall restore the surface text within 150 ms.
R4. When a hidden-text line gets keyboard focus, the system shall show the whole hidden text, so the game is playable without a mouse.
R5. When the hidden text is first shown, the effect shall call onReveal once (for the log).
R6. While the desk is loud (`--noise` above the red level), BreakText shall break the visible letter text. The break shall grow with noise.
R7. When noise falls below amber, the system shall restore the text within 300 ms.
R8. The system shall break at most 200 letters at once.
R9. The system shall write cursor and noise values to CSS variables and shall not re-render React per pointer event.
R10. Where the user prefers reduced motion, each effect shall swap text instantly and shall not drift or shake.
R11. The native cursor shall stay visible on every effect.
R12. Hidden-text lines shall show no cue. The hidden words appear only inside a small spotlight circle (about 3.5 rem) at the cursor, in the letter's own ink; the rest of the line keeps its surface words.
R13. Each effect shall accept props: `surface`, `hidden`, `onReveal`, `id`.
