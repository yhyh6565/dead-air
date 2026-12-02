# Spec: public-site (the station site, staff portal and sign-in, shown in the Browser) -- requirements (EARS)

Source: docs/game-design.md v7, sections 3.6, 4 (Act 0), 13. Code: `src/public/pages.tsx`, `src/data/{site,persona,offer}.ts`. The Mail window and the Team page are in the `apps` spec.

R1. The Browser shall open on the station Home page: show name, schedule, the Archive, "Send a letter" and a small "Staff" link.
R2. Home shall show the tagline "On air since 1974."
R3. The Archive shall list past transcripts from `src/data/endings.ts`. Each transcript shall look normal except its last lines.
R4. "Staff" shall open the staff portal, "Confirm your details for payroll".
R5. The portal shall show each persona field from `src/data/persona.ts` with its own Confirm control. The reader shall confirm every field before continuing.
R6. The name field and the cat-name field shall be editable text, 1 to 20 characters, prefilled with the defaults. Other fields shall be read-only.
R7. When every field is confirmed, the portal shall enable Continue, which shows the sign-in page with the desk code ND-07 prefilled and the Team link.
R8. When the reader signs in, the system shall start Act 1.
R9. If the URL has `?press=1`, then the system shall skip Act 0, use the default persona, and start Act 1.
R10. If the URL has `?act=N` (1-4) and optionally `&exposure=N` (0-4), then the system shall start at that act with that exposure. Out-of-range values shall be ignored. These parameters shall never be shown in-world.
R11. The system shall store persona values in memory and localStorage (`deadair.persona`) only. A new shift shall clear them.
R12. All controls shall be reachable by keyboard with visible focus.
R13. Where the viewport is narrower than 1100 px, the system shall show one window and a plain "This shift is best on a desktop." note, and still allow play.
R14. All text shall follow copy.md (fourth wall closed).
