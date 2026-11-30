# Spec: public-site (Act 0: public site, HR portal, sign-in) -- requirements (EARS)

Source: docs/game-design.md v5, "Persona onboarding", "Arc" Act 0.

R1. When the page loads without parameters, the system shall show the public station homepage: show name, schedule, episode archive, "Send a letter", and a small "Staff" link.
R2. The homepage shall show the tagline "On air since 1974. Nobody has asked us to stop."
R3. The episode archive shall list past transcripts. Each transcript shall look normal except its last lines (data in `src/data/endings.ts`).
R4. When the player opens "Staff", the system shall show the HR portal page "Confirm your details for payroll".
R5. The HR portal shall show each persona field from `src/data/persona.ts` with its own Confirm control. The player shall confirm every field before continuing.
R6. The preferred-name field and the cat-name field shall be editable text inputs, 1 to 20 characters, prefilled with the defaults.
R7. When every field is confirmed, the system shall show the desk sign-in with the desk code ND-07 prefilled.
R8. When the player signs in, the system shall start Act 1.
R9. If the URL has `?press=1`, then the system shall skip Act 0, use the default persona, and start Act 1.
R10. If the URL has `?act=N` (1-4) and optionally `&exposure=N` (0-4), then the system shall start at that act with that exposure. These parameters shall never be shown in-world.
R11. The system shall store persona values in memory and localStorage only.
R12. All controls on these pages shall be reachable and usable by keyboard, with visible focus.
R13. Where the viewport is narrower than 900 px, the system shall show a plain "This shift is best on a desktop" note and still allow play.
R14. All text on these pages shall follow copy.md (fourth wall closed).
