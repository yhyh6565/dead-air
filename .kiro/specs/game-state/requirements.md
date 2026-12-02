# Spec: game-state (clock, acts, slot, exposure, v6 mechanics, notes signals) -- requirements (EARS)

Source: docs/game-design.md v7, sections 5, 9, 10, 11, 12; docs/design-v6-horror.md.

## Clock and acts
R1. The system shall keep a shift clock from 01:00 to 04:45. The clock shall never go back within one attempt.
R2. The system shall map the clock to acts: Act 1 01:00-02:00, Act 2 02:00-03:00, Act 3 03:00-04:30, Act 4 04:30-04:44. Real durations shall come from `timings.ts` (Act 2 230 s, Act 3 190 s, Act 4 60 s).
R3. In Act 1 the clock shall advance only as the reader finishes the five Act 1 letters. In Acts 2-4 it shall advance at a fixed rate.

## Exposure
R4. The system shall keep exposure as an integer from 0 to 5. It shall never decrease within one attempt.
R5. While in Act 1 or Act 4, the system shall not change exposure.

## Slot
R6. While on air (Acts 2-3), the system shall run the Next-on-air bar with the length for the current act (Act 2: 25 s, Act 3: 20 s).
R7. The slot shall hold at most one letter. When the reader approves while the slot is full, the system shall refuse and signal it.
R8. When the reader rejects the slot letter more than 3 s before the bar ends, the system shall remove it from the slot and archive it.
R9. When the bar ends with a letter in the slot, the system shall mark it aired. If the letter is wrong, then the system shall add 1 exposure.
R10. When the bar ends with the slot empty, the system shall mark the top inbox letter aired and add exactly 1 exposure, whatever that letter is.
R11. While the desk is loud for more than 1.5 s (mic red), the system shall add 1 exposure. Noise shall add at most 2 exposure per attempt.
R12. When the reader answers a name question in chat, the system shall add 1 exposure.

## Endings and retry
R13. When exposure reaches 5, the system shall show the exposure-5 letter, have it read, and go to the Missing ending.
R14. When the clock reaches 04:45 before sign-out, the system shall go to the Missing ending.
R15. In Act 4 the system shall stop the bar and the mic exposure. The only actions shall be Reject-then-Sign-out, or Approve.
R16. The system shall choose the ending in this order: Missing (exposure 5, approved the 4B letter, or 04:45); Home (exposure 2-4); Dead Air (exposure 0-1).
R17. When the reader retries after Missing, the system shall increase the desk code by one (ND-08, ND-09 ...), restart the same act with the exposure, clock and inbox the act had at its start, and skip Act 0.
R18. The system shall keep a session log: aired letters, rejected letters, dead-air count, noise events, attempts.
R19. The system shall keep all numbers in `src/data/timings.ts`.

## v6 mechanics
R20. When a wrong letter is read from the slot (not dead air), the system shall garble Dana, then Theo, in chat for about 6 s, then deactivate each. Vic shall never be affected.
R21. When the reader approves a letter whose hidden line was never revealed, the system shall lock input, pause the shift clock and fill the screen with that line, then restore it. At most 3 per shift. No exposure.
R22. When the mic is red, the system shall replay clicks and keys 7 s later on the mic meter and the ON AIR light, and Theo shall post one line. At most 3 per shift. No exposure.
R23. A retry shall restore deactivated colleagues and queued ladder letters to the act-start copy. Flood and echo counts and the scroll-up count shall stay.

## Notes signals
R24. The store shall count scroll-up attempts (`scrollUps`). A new shift shall reset it; a retry shall keep it.
R25. The system shall derive the note signals from the store: dead-air count, noise events, echoes, floods, wrong letters aired, scroll-ups, exposure, clock, desk code and phase. `notesDue` shall be a pure function of them (see `predecessor-notes`).
R26. The menu-bar clock shall be a pure function of the shift clock and exposure (`menuClockMin`): equal at 0 and 1, 7 minutes ahead at 2 (never past 225), 225 from 3.
R27. `useGame` shall not import `useDesktop`. Only the bridge shall watch both.
