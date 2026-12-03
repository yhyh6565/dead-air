# Spec: predecessor-notes -- requirements (EARS)

Source: docs/game-design.md v7, section 8. Code: `src/data/notes.ts`, `src/state/notes.ts`, `src/state/desktopBridge.ts`, `src/state/desktop.ts`.

R1. Every former night-desk worker ND-01 to ND-06 shall have left one note for the next desk: ND-01 for ND-02, ND-02 for ND-03, and so on. ND-06 is R.'s handoff notes. This desk (ND-07) shall leave one for the next desk after a Missing ending.
R2. The system shall hold each note's author, recipient, place, file name, last-changed time (04:44 for R., 04:45 for the rest), triggers, banner and lines in `src/data/notes.ts`.
R3. A note shall arrive when any one of its triggers is met. A note shall arrive once. Delivery shall never remove a note, and a Missing ending shall not remove arrived notes.
R4. `notesDue(signals, unlocked)` shall return the ids that become due, in the order of `NOTES`. It shall return nothing unless the phase is `desk`, shall not return an id already unlocked, and shall never return R.'s note (the bridge delivers it at sign-in).
R5. Triggers shall be:

| Note | From | For | Place | Any one of |
|---|---|---|---|---|
| nd06 | R. | ND-07 | Chat file (R. room) | Sign-in (bridge, after 1.2 s) |
| nd01 | M. | ND-02 | Mail "For J." | Exposure 2, or 02:15 |
| nd05 | K. | ND-06 | Chat file (K. room) | First loud spell, first replayed echo, or 02:35 |
| nd02 | J. | ND-03 | Downloads | First screen flood, first wrong letter aired, or 02:50 |
| nd03 | S. | ND-04 | Downloads | Exposure 1, or 02:58 |
| nd04 | D. | ND-05 | Trash | Two scroll-up attempts, or 03:40 |
| nd07 | ND-07 | the next desk | Downloads | Desk code 8 or later |

R6. Every note from nd01 to nd05 shall have a clock trigger at or before 03:40 (clock 215 at most; nd04 at most 160, so it arrives at least 10 shift minutes before the 03:50 duplicate), so a careful reader who never errs still gets every note.
R7. Each note shall have at most one hidden line, shown only under the spotlight or on keyboard focus. A note shall not contain "!", a banned word, or a persona name.
R8. Each note from nd01 to nd05 shall be signed by its author and carry "Last changed 04:45". The Team log of each author from ND-01 to ND-05 shall end `04:45 File changed.` R.'s log shall not.
R9. A note shall not state a rule that R.'s page does not already state, and no note shall say what to do about the 4B letter.
R10. In Acts 1 and 2 an arrival shall show a banner and a badge. From Act 3 it shall show a badge only.
R11. The bridge shall deliver notes silently (badge, no banner) when a judge path jumps past their time or condition.
R12. Notes shall be reachable in every era: Files and Trash stay in the Dock, and Mail and Chat stay open to reach.
R13. Reading a note shall not pause the shift clock or the slot bar.
R14. No former worker shall write a letter in the inbox. They speak only in their notes.
