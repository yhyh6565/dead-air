# Spec: desk (the play screen, Acts 1-4) -- requirements (EARS)

Source: docs/game-design.md v5, "The Desk", "Handoff doc", "Arc", content rules.

## Layout
R1. The desk shall show: inbox (left), letter view with Next-on-air slot (centre), chat (right), top bar (shift clock, ON AIR light, desk-mic VU, live listener count), a Staff tab. R.'s handoff notes arrive in chat as a file, not a tab.
R2. The desk shall not show any count, quota, segment or exposure value.

## Letters
R3. The letter view shall show sender, sent time (24 h), sent from, and body.
R4. A line with hidden text shall look exactly like every other line (no underline or other cue). A letter shall have at most one hidden line.
R5. When the player selects a letter, the system shall show Approve and Reject. Approve sends it to the slot (game-state R7). Reject archives it.
R6. The top letter of the inbox shall have a faint highlight while on air.

## Inbox flow
R7. While in Act 1, the inbox shall hold the five Act 1 letters and shall not move by itself.
R8. While on air (Acts 2-3), new letters shall enter at the top at the act's rate, and the list shall scroll by itself.
R9. When a letter passes the bottom edge of the inbox, the system shall mark it handled and the player shall not be able to scroll back to it.
R10. When the player tries to scroll up past the handled edge, the system shall not move and shall count the attempt in the log.
R11. Where the user prefers reduced motion, new letters shall appear in place without scrolling, and the bar shall still run.

## Content (data rules, enforced by content lint)
R12. Real letters shall never mention the station, the desk or staff, and shall never be sent from Hale St.
R13. Every ladder letter shall mention the station or the desk.
R14. Between 03:00 and 03:33, at least one in three letters shall be a real listener sent outside that window.
R15. Exactly one duplicate letter shall arrive at about 03:50, outside the 03:00-03:33 window; the second copy shall have a different "sent from".
R16. In Acts 2-3, no more than two wrong letters shall be next to each other at the top of the inbox.
R17. When the player first rejects a letter on air, the next arriving letter shall be "Thank you for reading me."
R18. When exposure rises, the next ladder letter (L1-L4) shall be placed in the inbox within the next three arrivals.

## Handoff doc
R19. R.'s notes shall arrive as the first chat message, from "R. (deactivated)" at 04:44, as a file `handoff-notes.txt`. The first press shows a 0.9 s download, then the file opens in a Notes window over the centre column with the doc from `src/data/handoff.ts`: normal part, rules R1-R9 (R7 struck through), and comments. Each reopen loses one more rule (R7, then R4). After the third close the message reads "This message was deleted." and cannot be opened.
R20. Comments shall be shown only under the cursor (or by keyboard focus) next to their rule.
R21. The last comment shall be stamped with tonight's date and 01:00.

## Chat
R22. Chat shall play scripted messages from `src/data/chat.ts` at set clock times and on set events (first dead air, first aired wrong letter, Act 4 start).
R23. In Act 1, Dana shall say "Keep that filled when we go live." while the slot is shown greyed.
R24. In Act 3, one message shall ask the player's name. When the player types a reply that contains the persona name, the system shall add exposure (game-state R12). Not replying shall have no cost.
R25. In Act 4, the system shall show Vic "This one's for you.", Dana "Need one more!", and R. (deactivated) "If it's read, there are two of you."

## Staff tab
R26. The Staff tab shall list ND-01 to ND-06 as Missing, each with a routine last-shift log from `src/data/staff.ts`, and the current desk code as On shift.

## Noise
R27. The VU meter shall show green, amber, red from pointer speed, click rate, scroll speed and typing speed. Amber shall come 1 s before red.
R28. While the VU is red, letter text in view shall break (text-effects BreakText).

## Act 4
R29. When Act 4 starts, the system shall place the 4B letter in view, stop the bar and the VU exposure, and show only Reject, Approve and (after Reject) Sign out.
