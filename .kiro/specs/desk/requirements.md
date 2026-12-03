# Spec: desk (the Desk window, Chat, R.'s page; Acts 1-4) -- requirements (EARS)

Source: docs/game-design.md v7, sections 5 to 7. Code: `src/desk/`. The menu bar, Dock and windows are in `desktop-shell`; Notes, Files and the Team page are in `apps`.

## Layout
R1. The Desk window shall show the letter log (left), the letter with the Next-on-air slot (centre), and a header with the studio name, the desk code, the ON AIR light, the listener count, the desk-mic meter, a clock wheel and the shift clock ("Shift HH:MM"). Chat is a separate window. The ON AIR light shall be lit only in Acts 2 and 3 and unlit at an ending; the listener count shall show from Act 2 until an ending (the word "Listening" visible to screen readers only); the mic meter shall show from sign-in until an ending. None of these is in the menu bar. There is no Staff tab and no top bar.
R2. The desk shall not show any count, quota, segment or exposure value.
R2a. The Desk window title shall read "Studio B · Letter desk · ND-NN", where NN is the current desk code.
R2b. The clock wheel shall cover the 01:00-05:00 shift, show a hand at the shift clock and a red mark at 04:45, and be hidden from screen readers; the "Shift HH:MM" text shall stay.
R2c. Each log row shall show the sent time (monospace), a read length (m:ss, from the line count), the sender, a status chip and the first line. Chips: New, Next (slot), Aired, Held. The Aired chip shall look like the other chips, with no red judgement. A chip shall never show whether a letter is wrong.
R2d. The slot shall show the bar's remaining seconds as m:ss next to the bar. For the last five seconds it shall turn red; it shall not change any timing.

## Letters
R3. The letter view shall show sender, sent time (24 h), sent from, and body.
R4. A line with hidden text shall look exactly like every other line (no underline or other cue). A letter shall have at most one hidden line.
R5. When the reader selects a letter, the system shall show Approve and Reject. Approve sends it to the slot (game-state R7). Reject archives it.
R6. The top letter of the inbox shall have a faint highlight while on air.

## Inbox flow
R7. In Act 1 the inbox shall hold the five Act 1 letters and shall not move by itself.
R8. While on air (Acts 2-3), new letters shall enter at the top at the act's rate, and the list shall scroll by itself. Newest sent time shall sit on top.
R9. When a letter passes the bottom edge of the inbox, the system shall mark it handled and the reader shall not be able to scroll back to it.
R10. When the reader tries to scroll up past the handled edge (wheel or Up, Page Up, Home), the system shall not move and shall count the attempt in the store (`scrollUps`).
R11. Where the user prefers reduced motion, new letters shall appear in place without scrolling, and the bar shall still run.

## Content (data rules, enforced by content lint)
R12. Real letters shall never mention the station, the desk or staff, and shall never be sent from Hale St.
R13. Every ladder letter L0 to L4 shall mention the station or the desk.
R14. Between 03:00 and 03:33, at least one in three letters shall be a real listener sent outside that window.
R15. Exactly one duplicate letter shall arrive at about 03:50, outside the 03:00-03:33 window; the second copy shall have a different "sent from".
R16a. One Act 3 wrong letter (Aldous P., tag R1) shall pass every handoff rule; its visible weather line repeats an archive transcript line word for word and its hidden line gives the date.
R16b. Contamination bursts shall have no laughter or pleading and shall call the reader by {name}; {name} is allowed there.
R16. In Acts 2-3, no more than two wrong letters shall be next to each other at the top of the inbox.
R17. When the reader first rejects a letter on air, the next arriving letter shall be "Thank you for reading me."
R18. When exposure rises, the next ladder letter (L1-L4) shall be placed in the inbox within the next three arrivals.
R19. No letter shall come from a former night-desk worker. The 02:27 Canal Row letter shall be an anonymous wrong letter on R2.

## R.'s handoff page (shown in Notes)
R20. The page shall show the normal part, rules R1-R9 (R7 struck through) and comments. Comments shall show only under the cursor or on keyboard focus, next to their rule.
R21. The last comment shall be stamped with tonight's date and 01:00.
(How the file arrives, is counted and is deleted is in `apps` R17-R20.)

## Chat
R22. Chat shall play scripted messages from `src/data/chat.ts` at set clock times and on set events (sign-in, Act 2, first dead air, first aired wrong letter, Act 3, Act 4).
R23. In Act 1, Dana shall say "Keep that filled when we go live." while the slot is shown greyed.
R24. In Act 3, Vic shall ask the reader's name. When the reader types a reply that contains the persona name, the system shall add exposure (game-state R12). Not replying shall cost nothing.
R25. In Act 4, the system shall show Vic "This one's for you.", Dana "Need one more." and R. (deactivated) "If it's read, there are two of you."
R26. A file from a deactivated user shall show as an attachment bubble in that user's room (R. or K.) once its note has been delivered, with a time label, and shall open in Notes.
R26a. Chat shall be a messenger: a room list on the left (avatar, name, last line, time, unread count) and the open room on the right (header with status, bubbles grouped by sender with a time in each, a composer bar). Rooms: # night-desk (every line that is not a direct message or a file; default), R. (deactivated), K. (deactivated), Vic (direct messages, including the name question and the reply box), and Dana or Theo (their burst lines, greyed once deactivated; in # night-desk their name turns grey and earlier lines stay).
R26b. Each room shall show an unread count; opening a room marks it read; the Dock Chat badge shall be the total. Nothing shall switch the room by itself. A banner about a chat file shall open Chat on that room.
R26c. The room list shall be buttons with `aria-current` on the open room. Only the open room shall be a polite live region. Room names and labels shall follow the copy rules.

## Noise
R27. The mic meter shall show green, amber, red from pointer speed, click rate, scroll speed and typing speed. Amber shall come 1 s before red.
R28. While the meter is red, letter text in view shall break (text-effects BreakText).

## Act 4
R29. When Act 4 starts, the system shall place the 4B letter in view, stop the bar and the mic exposure, and show only Reject, Approve and (after Reject) Sign out.

R2d. When a letter airs on air (Acts 2 and 3), the Desk shall show a caption that types out the letter as Vic reads it, using each line's hidden text where it has one, with {name} and {cat} filled. With reduced motion lines appear whole. The caption shall not take focus or block input.
R2e. Vic's one chat reaction to the first wrong letter shall come about 20 to 40 s after it airs (10 shift minutes). In Act 3 the back-timer shall not pulse.
