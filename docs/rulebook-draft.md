# Rulebook draft v2 (Napolitan / rule horror)

Status: SUPERSEDED by the handoff doc in docs/game-design.md (draft v4). Kept for history; references and research still valid.

## In-world text

NIGHT SIGNAL FM -- Overnight Letters Desk
Staff Guidelines, rev. 7

1. Your shift runs 01:00 to 04:44. There is no 04:45.
2. Read each letter once. The host reads it after you.
3. Sign in with the badge on your desk, not your name. The host only reads names it has been given.
4. Some letters contain a line written to you, not to the host. Flag it. Do not read it aloud.
5. (number skipped; faint impression visible under the cursor)
   "If a letter describes the room you are in, it was sent from the room you are in."
6. Do not scroll back. Letters you have passed have already been read.
   If a letter appears twice, the second one is not from a listener.
7. Type at the speed you speak. The host answers whatever it can keep up with.
8. ~~The host is in Studio B.~~ (handwritten) There is no Studio B.
9. If ON AIR turns on and you did not turn it on, log out.
   Do not finish the letter on screen. It will be finished for you.

Added during play (the stamp shows the player's own session time):

10. Do not hold your cursor still on a line.        -- rev. 8, {sessionTime}
11. When ON AIR turns on, keep reading.               -- rev. 8, {sessionTime}

## Margin notes (cursor reveal only)

- Next to rule 1: "The clock runs faster when you get things wrong."
- Next to rule 3: "S. used hers."
- Next to rule 5: "D. tore this one out. He said it was easier not to know."
- Next to rule 9: "R. wanted to see how it ended."
- Bottom of page: "Rules with a time on them were not written by the station."

## Staff roster (Settings > Staff)

All previous staff: status "Missing" (user, 2026-11-30).
Each row opens to that person's last shift log. The log is routine desk-system output: times and actions only. It never explains anything. The player infers the broken rule.

| Badge | Status | Last shift log (excerpt) | Rule broken (never stated) |
|---|---|---|---|
| #1 M. | Missing | 04:44 Queue cleared. / 04:44 Sign-out pending. | 1 (log stops; no 04:45 entry) |
| #2 J. | Missing | 02:31 Letter 3 flagged. / 02:31 Flagged line read to host for confirmation. | 4 |
| #3 S. | Missing | 01:00 Signed in: Sara Kim. / 01:02 Host greeting: "Good morning, Sara." | 3 |
| #4 D. | Missing | 03:50 Letter 12 re-opened. / 03:51 Letter 12 received. | 6 |
| #5 K. | Missing | 02:14 Reply received. / 02:14 Reply sent. | 7 (order is reversed) |
| #6 R. | Missing | 04:10 ON AIR (unscheduled). / 04:10 Letter on screen: read to end. / Sign-out: none. | 9 |
| #7 {badge} | On shift | (live log of the player's own shift) | -- |

## Letters from previous staff

Some queue letters are from former night-desk staff, sent in as ordinary listener letters.
They never say "I worked here" outright. Each carries one line written to the current desk (rule 4), which is the line to flag. Flagging it keeps it from the host.

| Where | Sender line | Body (excerpt) | Line to flag |
|---|---|---|---|
| Level 2 | "M., a night owl" | I listened every night until 4:44. I never heard the last minute. | "If you are at the desk, go home on time." |
| Level 2 | "S." | Please stop saying my name on air. I only said it once. | "Whoever reads this first: it does not need yours." |
| Level 3 | "J." | I read one line out loud to check it. Since then I can't stop. | "Don't read the line out loud. It hears it." |
| Level 4 (appears twice) | "D." | I keep getting my own letter back. I only sent it once. | First copy: "Don't go back up for this." The second copy is the duplicate (rule 6) and has no line to flag. |
| Level 5 | "K." | You answered me before I finished. | "Let the new one finish their own sentences." |
| Level 6, before ON AIR | "R." | I wanted to know how the letter ended. | "When the light comes on, it will be addressed to you. Don't finish it." |

## Fourth-wall rule

Nothing in the world knows it is a game. In-world text never says player, level, game, retry, click or save.
Desk-software words are fine: queue, letter, flag, reply, sign in, sign out, scroll, cursor.
Game over and retry appear in-world as: shift log ends, the next badge number signs in.

## Rule to level map

| Level | Rule | What the player does | Consequence |
|---|---|---|---|
| 1 Login | 3 | Type the desk badge `INTERN-07`, not a name | Typed name is used later (on air, ending) |
| 2 Letters | 4, 5 | Flag the line about you | Wrong flag: clock jumps forward |
| 3 Blurred | 10 (live) | Hold still to read | Rule 10 appears afterward: you already broke it |
| 4 Runaway | 6 | Do not scroll up; skip the duplicate letter | Scroll-up attempts are counted; flagging the duplicate costs time |
| 5 Reply | 7 | Type slowly | The box finishes your sentence |
| 6 ON AIR | 9 vs 11 (live) | Trust 9, log out within 8 s | Log out: ending A. Keep reading: ending B |

## Fairness cue

The lie is always a rule stamped with the player's own session time. A note says so. The player can check it against the corner clock.

## Proposed change (needs user decision)

Plan: Notice meter -> shift clock. Mistakes push the clock forward. 04:45 is game over ("Left at 04:45"), same as #2.
Because: rule 1 then explains the fail state, and a clock is easier to read than a meter.

## References

- Napolitan / manual horror overview: https://www.postype.com/en/@blog/post/16091438
- Rule Horror (Chinese 规则怪谈, contradicting rules): https://en.wikipedia.org/wiki/Rule_Horror
- Sunny Station 64 (shift rulebook game): https://icelucky.itch.io/sunny-station-64
- The Exit 8 (spot the anomaly, binary rule): https://en.wikipedia.org/wiki/The_Exit_8
- Pontypool (radio studio, infectious words): https://en.wikipedia.org/wiki/Pontypool_(film)
- The Mandela Catalogue (cruel broadcast instruction): https://mandela-catalogue.fandom.com/wiki/The_Mandela_Catalogue_Vol._1
