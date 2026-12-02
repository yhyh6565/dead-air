# Dead Air -- whole-game design (draft v5)

Status: proposal for user review. v5 = v4 + fixes from two reviews (gameplay, story), 2026-11-30.
Replaces v3 (Host-writes-a-draft idea dropped). docs/rulebook-draft.md is superseded by the handoff doc below.
Specs and product.md are NOT yet updated to this design.

## One sentence
On your first night as the letter screener for a late-night radio show, you decide which listener letters go on air -- but some senders are not people, the host is not a person either, and the letters slowly start describing you.

## Who is who
| Who | What they are | What they want |
|---|---|---|
| You: Jamie Park (name editable), desk code ND-07 | New night-desk screener, first shift | Finish the shift and go home |
| Senders | Mostly ordinary listeners. Mixed in: the dead, and things that are neither | Get on air. Being read on air is how they get in. Being read by the desk, even to be rejected, is how they find you |
| Vic, the host | Warm, professional, not human. Reads whatever is in the slot. Likes the wrong ones best | More of the wrong letters on air. Eventually, the one about you |
| Dana, producer (chat) | Human, busy, kind. Never looks at the inbox, only at whether the slot is filled | No dead air |
| Theo, engineer (chat) | Human, tired, notices things | The signal to stay clean |
| R., ND-06 (handoff doc, deactivated chat) | Your predecessor. Missing | That you do not end up like R. |

Public site tagline: "On air since 1974." The station is never explained.

## Persona onboarding (Act 0)
Station HR portal, "Confirm your details for payroll". The player confirms each field (one click each), so each one is read:
- Preferred name (typed; default Jamie)
- Address: 212 Hale Street, Apt 4B (small static commute map)
- Commute: last Line 2 bus, gets off at Hale & 9th
- Lives with: a grey cat (name typed; default Miso)
- Uniform note: "Wear your own coat. (On file from interview: yellow raincoat.)"
- Spare key: "Under the mat at 4B, per your interview form."
- Emergency contact: "None on file."
- Start: tonight, 01:00
Later letters reuse exactly these details. Nothing in the world says "this is you".

## The Desk (one play screen for the whole game)
- Inbox (left): live list of incoming letters. New letters enter at the top; while on air the list scrolls by itself. The top letter has a faint highlight (Vic's pick if the slot runs empty).
- Letter (centre): sender, sent time (24 h, always shown), sent from, body. Lines with hidden text look like every other line (no cue); a small spotlight at the cursor shows the hidden words only where it falls. At most one hidden line per letter. Approve / Reject.
- Next-on-air slot (above the letter): one slot and a draining bar.
- Chat (right): #night-desk with Dana, Theo, Vic; DMs.
- Top bar: shift clock, ON AIR light, desk-mic VU meter (green / amber / red), live listener count.
- Side tabs: Handoff (R.'s doc with comments). Listener map (optional, cut first).

## Core loop
Read a letter (move the cursor over the lines; where the light falls, a line may say something else) -> check it against the handoff rules -> Approve (to the slot) or Reject (archived) -> next.

## Pressure 1: the Next-on-air slot
- While on air, a bar drains. When it runs out, Vic reads whatever is in the slot.
- Empty slot = dead air. Vic reads the highlighted top letter of the inbox. Dead air is always exactly +1 exposure, whatever he reads.
- The slot holds one letter. A second Approve while it is full is blocked (short shake).
- Reject on the slot pulls a letter back, until 3 s before the bar ends.
- In Act 1 the slot is shown greyed, with no bar. Dana: "Keep that filled when we go live."

## Pressure 2: exposure (0-5, never shown as a number)
+1 each:
- A wrong letter is read on air from the slot.
- Dead air.
- The desk is loud: VU red for over 1.5 s. Red = pointer over ~1,200 px/s, or over 5 clicks/s, or fast scroll, or fast typing. Amber warns 1 s before red. Normal hover reading never reaches red. Noise can add at most 2 exposure per shift.
- Answering a name question in chat (rule 6).

How it shows -- letters about the desk get more specific. Every ladder letter mentions the station or the desk, so rule 2 always applies:
| Exposure | Letter line | Sent from |
|---|---|---|
| 0 | "Hello to whoever is up at the station at this hour. I listen every night. I'm not sure anyone reads these." | Northside |
| 1 | "A person in a yellow coat went in the station's side door at ten to one. I waved. They didn't wave back." | Downtown |
| 2 | "The last 2 bus is empty except for the one from the station in the yellow coat. They get off at Hale & 9th." | Hale St area |
| 3 | "There is a grey cat in the window of 4B. {cat} has been waiting up for the night desk." | Hale St |
| 4 | "The key was under the mat. I let myself in while you were at the desk. {cat} didn't mind. Nobody will notice for a few days." | 212 Hale St |
| 5 | "Hi Vic. It's {name}, from 4B. I got home early tonight. {cat} was waiting by the door. I think I'll stay in. You can tell the desk they don't need to come back." Sent now, signed {name}. Vic reads it at once. -> Missing | 212 Hale St, Apt 4B |

How it shows -- the desk falls back in time (era decay, user decision 2026-12-01). Each exposure moves the desk one era back. It never comes forward in a shift; retry (new desk code) starts at the act's exposure.
| Exposure | Era | Look |
|---|---|---|
| 0 | 2026 relaunch | Cool white, rounded, soft shadows. Too clean. |
| 1 | 1998 | Grey bevelled windows on a teal desktop, square corners. |
| 2 | 1986 | Amber terminal text, scanlines, monospace. |
| 3-4 | 1974 | Red tint, torn pixel bands, crushed headings. Letters and clock stay readable. |
The fall plays a 650 ms break (red bands, shake, colour tear). Reduced motion: the era swaps with no break. Code: `src/state/era.ts`, `src/desk/era.css`.

After the player's first rejection, one letter arrives: "Thank you for reading me." (Being read by the desk is the contact.)

## Handoff doc (the rulebook) -- "Night desk handoff, from R. (ND-06)"
How it arrives: the first chat message, from "R. (deactivated)" at 04:44, is a file `handoff-notes.txt`. It downloads once and opens in a Notes window. Each reopen loses one rule (R7, then R4); after the third close the message is deleted. Read it well the first time.

Normal part: shift 01:00-04:44. Approve sends a letter to the slot; Reject archives it. Vic needs a letter in the slot when the bar runs out. If it's empty, he picks one himself. He never picks a good one. Dana produces, Theo is engineering. The desk mic is always on (Theo can't fix it).

"Stuff the manual doesn't cover":
1. Read every letter with your cursor on it. Some lines only say what they say when you're looking.
2. If a letter mentions the desk, whoever is at it, or anyone at the station, reject it. Listeners don't know we exist.
3. Letters sent between 03:00 and 03:33 aren't from listeners. Reject. Some will be from people you want to believe.
4. Don't go back up the inbox. If you see the same letter twice, the second one isn't the same letter.
5. Keep the desk quiet. They listen to the show, and the mic is on.
6. Nobody at the station will ask your name in chat. They know it. If someone asks, don't answer.
7. ~~Vic is nice.~~
8. If a letter comes from your address, it isn't from you. Don't approve it.
9. Sign out before 04:45.

Comments (doc-style, by R., dated R.'s last night):
- on 3: "My sister wrote at 03:12. It wasn't her."
- on 5: "Slow hands. I mean it."
- on 7: "Vic reads whatever you give him. He likes the wrong ones better."
- last comment, stamped tonight, 01:00 (the minute the doc opens): "You're doing fine." Never explained.

Content rules that keep the puzzle fair:
- Real listeners write about the show, songs and their own lives. They never mention the station, the desk or staff.
- No real letter is sent from Hale St.
- During 03:00-03:33, at least 1 in 3 letters is a real listener sent outside the window (02:5x or 03:34+).
- Rule 4 is one scripted event (about 03:50, outside the 03:00-03:33 window so rule 4 alone decides it): a duplicate letter whose second copy has a different "sent from". No other duplicates.
- Never more than 2 wrong letters in a row at the top of the inbox in Acts 2-3.

## Former staff
ND-01 to ND-06, all Missing (HR portal, Staff tab). Each has a routine last-shift log, no explanations (see copy.md).
One sends a letter in Act 2 (rejected by rule 2): "... Please reject this after you read it." More only if time allows.

## Arc (about 10 minutes, one continuous shift)
| Act | Clock | Real | Bar | Letters | Wrong share | What happens |
|---|---|---|---|---|---|---|
| 0 Hire | -- | 1:30 | -- | -- | -- | Offer email first (who you are tonight, desk code, "Open the staff portal"; or visit the station site). Public site (archive transcripts end oddly). HR portal: confirm details. Sign in with desk code. |
| 1 Handoff | 01:00-02:00 | 2:30 | none | 5, own pace | 1 of 5 | Off air. Read R.'s handoff. Chat hellos. Slot shown greyed. Teaches hover and rule 2. No exposure possible. |
| 2 On air | 02:00-03:00 | 3:50 | 25 s | ~18 | ~35% | ON AIR lights. Inbox scrolls by itself. Slot bar live. VU matters. Ladder letters begin. One former-staff letter. |
| 3 Close | 03:00-04:30 | 3:10 | 20 s | ~22 | ~50% | 03:00-03:33 window. Duplicate at 03:50. Name question in chat. Vic DMs (optional). |
| 4 Sign-off | 04:30-04:44 | 1:00 | none | 1 | -- | Slot, bar and VU stop. The 4B letter: "I'm home now. Come home when you're done." Vic: "This one's for you." Dana: "Need one more!" R. (deactivated): "If it's read, there are two of you." Two actions only: Reject then Sign out, or Approve. |

Careful-player check: a letter takes 4-6 s to read with hover. A 25 s bar allows 4-5 reads at 35% wrong; a 20 s bar allows 3-4 reads at 50% wrong. A careful player always finds one real letter. A rushing player reaches exposure 5 in about 10 letters.

## Endings (checked in this order)
| Ending | Condition | What the player sees |
|---|---|---|
| Missing | Exposure reached 5, OR approved the 4B letter, OR clock reached 04:45 | Vic reads the letter. HR portal: ND-07 Missing. |
| Home | Rejected the 4B letter and signed out, exposure 2-4 | Silence. Then the public "Send a letter" page: "Thanks for your letter, {name}. We'll read it tomorrow night. Tell {cat} goodnight." |
| Dead Air | Rejected the 4B letter and signed out, exposure 0-1 | Silence. Public archive transcript: "04:44 -- [dead air]" then "04:45 -- [listener count: 1]". |

## Retry (in-world)
The shift log ends. ND-08 signs in at the start of the same act (Act 0 is skipped). The handoff doc has one new comment, from ND-07 (optional).

## Reduced motion
The inbox does not scroll by itself; new letters appear in place. The bar stays. Hover reveal swaps instantly. VU uses click and typing rate only.

## Judge and test paths (never shown in-world)
- `?press=1`: skips Act 0, default persona, starts Act 1.
- `?act=N&exposure=N`: jump for testing.

## Feature map (user's list)
| Feature | In this game |
|---|---|
| Cursor-only text change | Spotlight reading of a letter's lines; doc comments |
| Irreversible scroll + auto-scroll | Live inbox on air; passed letters are handled |
| Text breaks with fast scroll | Loud desk -> letter text breaks |
| Login gate | Offer email -> (public site) -> HR portal -> desk sign-in |
| Speed escalation | Desk-mic VU -> exposure |
| Radio visuals | ON AIR, VU, broadcast waveform, live listener count, static when they listen |

## Demo video (2:30), five shots
1. 0:00-0:25 Public site, HR portal: confirm address, bus, cat, coat. Hold this shot.
2. 0:25-0:55 Desk with R.'s handoff. Hover reveals a hidden line.
3. 0:55-1:25 On air: inbox scrolls, bar drains, VU goes red, text breaks.
4. 1:25-1:55 Ladder: yellow coat -> cat in the window of 4B -> "I let myself in." Hold this shot.
5. 1:55-2:30 The 4B letter, Vic reads it, HR Staff tab flips to "ND-07 Missing".

## Scope (4 days)
- Must: public site, HR onboarding, desk (inbox, letter, slot, Approve/Reject, hover reveal), handoff doc, scripted chat, auto-scroll on air, exposure ladder, VU noise, Act 4 letter, 3 endings, ?press=1.
- Cut first if late: listener map, Vic DMs, retry comment, name question, slot pull-back, extra former-staff letters.

## v6 horror mechanics (added 2026-12-01; full detail in `docs/design-v6-horror.md`)
| Mechanic | One line |
|---|---|
| Contamination | A wrong letter read from the slot garbles Dana, then Theo, in chat for about 6 s; each is then deactivated like R. and listed Missing. Vic never. |
| Hidden-line flood | Approving a letter whose hidden line was never read floods every on-screen character with that line for a moment, then restores. Max 3 per shift, no exposure. |
| Broadcast delay | Clicks and keys during a red VU replay 7 s later on the VU, ON AIR light (and sound if on). Theo notices. Max 3 per shift, no exposure. |

