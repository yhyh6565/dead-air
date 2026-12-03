# Dead Air -- game design (v7)

Source of truth for what the game is. Technical design: `docs/design-v7-desktop.md`. Build plan: `docs/plan.md`.
Kiroween 2026, Devpost Costume Contest. English UI. Browser only. About 12 minutes (11 to 14 depending on how long you read).

## 1. Premise

You start a first night shift as the letter screener at a late-night radio station. You sit at the station's own computer, a desktop that is already switched on. Listener letters arrive. You decide which go on air. Some senders are not people. The host, Vic, is not a person either, and he likes the wrong letters best. As the night goes on, the letters start describing you, and the computer you are using starts to look older than it is.

Genre: Napolitan / rule-based horror. The horror is text, found through interaction. No jump scares, no gore. The product is calm and believable. Wrongness is found, never announced.

Goal: sign out before 04:45 without being found.

Tagline on the public site: "On air since 1974." The station is never explained.

## 2. Who is who

| Who | What they are | What they want |
|---|---|---|
| You: Jamie Park (name editable), desk code ND-07 | New night-desk screener, first shift. Lives at 212 Hale Street Apt 4B, last Line 2 bus, grey cat Miso (name editable), yellow raincoat, spare key under the mat, no emergency contact | Finish the shift and go home |
| Senders | Mostly ordinary listeners. Mixed in: the dead, and things that are neither | To get on air. Being read on air is how they get in. Being read by the desk, even to be rejected, is how they find you |
| Vic, host | Warm, professional, not human. Reads whatever is in the slot. Likes the wrong ones best | More wrong letters on air. In the end, the one about you |
| Dana, producer (chat) | Human, busy, kind. Looks only at whether the slot is filled | No dead air |
| Theo, engineer (chat) | Human, tired, notices things | The signal to stay clean |
| ND-01 M., ND-02 J., ND-03 S., ND-04 D., ND-05 K., ND-06 R. | The six night-desk workers before you. All listed Missing. Each left a note for the next desk | That the next desk does not end the way they did |

Nothing in the world knows it is a game. See section 14 for the word rules.

## 3. The desktop

The whole game happens on one computer: the night-desk workstation of Night Signal FM. Its system is called Night Signal Workstation (menu title "Night Signal"). It has its own logo (a ring with a red dot), its own icons (drawn in CSS and inline SVG) and system fonts only. It borrows general desktop habits: a menu bar with a clock, a Dock of apps along the bottom, windows with a title bar and three round buttons, notification banners. Nothing is copied from any real operating system.

### 3.1 Screen layout (reference 1440 x 900)

```
+-------------------------------------------------------------------------------------+
| (o) Night Signal  Desk  File View Help                                  (speaker)  Thu 02:00 |  menu bar
+-------------------------------------------------------------------------------------+
|  +--------------------------------+                       +-------------------+     |
|  | Desk                  o o o    |                       | banner (top right)|     |
|  | inbox | letter | next on air   |   +---------------+   +-------------------+     |
|  |       |        |               |   | Chat  o o o   |                             |
|  +--------------------------------+   +---------------+                             |
|                                       | Notes o o o   |      wallpaper              |
|                                       +---------------+                             |
|                 [Mail][Browser][Desk][Chat][Notes] | [Files][Trash]                    |  Dock
+-------------------------------------------------------------------------------------+
```

- Windows are fixed. They do not drag or resize. Clicking a window, or its Dock icon, brings it forward.
- During the shift the Desk window sits on the left (58 by 66 percent of the stage). Chat (44 percent high, 31 percent wide) and Notes (44 percent high) stack in the right column, so reading a note never covers the Desk. Mail and Files open over the lower right and may overlap Notes. Only the Browser is large and covers the Desk. Reading costs attention, not space.
- A window that has keyboard focus comes to the front. A window completely covered by another cannot take focus.
- Below 1100 px wide the Desk window fills the screen, the Dock is hidden, and a "best on desktop" note shows. Nothing breaks.

### 3.2 Menu bar

The menu bar holds only the computer's own things. Station state (ON AIR, listeners, the desk mic meter, the desk code) belongs to the Desk window header (section 5).

| Item | Shows |
|---|---|
| Left | Ring logo, the name "Night Signal" and the focused app (bold), then File, View, Help as plain labels (not interactive) |
| Sound | The sound toggle: a small speaker icon button, crossed when sound is off. Accessible name "Sound on" or "Sound off", with the same text as a tooltip |
| Clock | Weekday and time, for example "Thu 02:00". This is the workstation clock. It is not the shift clock (section 9.3). The shift clock is always shown in the Desk window header as "Shift 02:14". At an ending it reads 04:45, the time the shift ended, in all three endings |

### 3.3 Dock

Seven items, always in this order: Mail, Browser, Desk, Chat, Notes, a divider, Files (opens Downloads), Trash. Open apps have a dot. Badges show unread: Mail (unread mail), Chat (unread lines over all rooms), Files (files that arrived and have not been opened). Trash shows full or empty. Mouse and keyboard order never change, in any era.

Before sign-in (Mail, Browser only): Desk, Chat, Notes, Files and Trash are shown dimmed, with no dot or badge, and do not open (`aria-disabled`). After sign-in they all open. Files and Trash stay visible in every era.

### 3.4 Windows

Title bar with the app name and file or page name. Three round buttons at the left, all plain grey in the first era. Only Close is a button. The other two are decoration (`span aria-hidden`, not focusable).

| Window | Closes | Notes |
|---|---|---|
| Desk | Never. Close answers "Not now." | The shift software. It is the only window that must stay |
| Chat | Yes, until the desktop falls to 1986. From 1986 on, "Not now." | Closing hides it. New messages light the Dock badge |
| Mail, Browser, Files | Yes | During the shift the Browser opens on the station site home page and the Mail window shows the offer email with "Open the staff portal" as plain text (not a link) |
| Notes | Yes | Shows one file or "No file." Closing the window while R.'s file is on screen counts toward its deletion (section 7). Nothing else does |

### 3.5 Notifications

A banner in the top-right corner: app name, sender, one line. It shows for 6 seconds, or until pressed. Pressing it brings that app forward. It never takes keyboard focus. At most one banner at a time; the next waits. During a screen flood banners wait until the flood ends. Banners are announced to screen readers politely.

Chat messages do not produce banners; they only light the Chat badge and the room's count. The exceptions are the files from R. and K.; pressing that banner opens Chat on R.'s or K.'s room. Banners for notes and for file moves are shown only in Acts 1 and 2. From 03:00 on the same arrivals give a badge only. The Directory banner (a colleague deactivated) is always shown.

### 3.6 Apps

| App | Window | What it is for | Content |
|---|---|---|---|
| Mail | Mail | A plain webmail client: top bar with a search field and an account circle (persona initial), a rail (Compose, Inbox with unread count, Starred, Sent, Drafts, Trash), a message list (checkbox, star, sender, subject and snippet, time) and a reading view (subject, sender circle, name and address, "to me", time, Reply and Forward). The offer email is open on the first screen; later M.'s "For J." joins as a second unread row (section 8) | Compose, Reply, Forward and search do nothing. Only Inbox and Starred hold mail; Sent, Drafts and Trash are empty. During the shift the "Open the staff portal" line is plain text. Narrow window: the rail keeps icons only. Eras recolour it: grey bevelled list (1998), amber text list (1986), red (1974) |
| Browser | Browser, with an address bar (read-only text) | Station site, staff portal, desk sign-in, the Team page | `nightsignal.fm` (Home, Archive, Send a letter), `staff.nightsignal.fm` (HR portal, Team), `desk.nightsignal.fm/sign-in` |
| Desk | Desk | The job: inbox, letter, Next-on-air slot, shift clock | Section 5 |
| Chat | Chat, #night-desk | Dana, Theo, Vic, and messages from deactivated users | Section 6 |
| Notes | Notes | Reads one text file. Opened only from Chat, Files or a banner; there is no list inside it. With nothing open it reads "No file." | R.'s handoff notes, predecessor notes |
| Files | Files, with Downloads and Trash | Files that arrived and files that were deleted | Section 8 |

The public site reads as a radio station: wordmark "Night Signal FM" with "98.7 FM" and a small tuning dial (in 1974 the needle drifts slowly; still under reduced motion); an "On air now" bar (The Overnight Show, with Vic, 01:00 to 04:44) with Listen live; a Mon to Sun schedule grid by daypart; presenter cards (Vic's photo frame is empty); a studio line number whose last four digits are the flat (4B, 212: 555-0412, never explained); and "Write to the studio". Before sign-in the bar says the show starts at 01:00 and nothing plays. During the shift Listen live plays a quiet carrier hiss and, if the desk mic has been loud, the desk noise replayed. It starts only on a press and only with sound on; with sound off it shows a muted note. The staff pages (HR, sign-in, Team, the era-3 details window) carry an internal header: "Night Signal FM · Staff Services · Studio B".

The Team page (HR portal) is a shift roster: a bar per night desk ND-01 to ND-06 on a 01:00 to 05:00 axis, every bar stopping at one drawn cut at 04:45, then the table: ND-01 to ND-06, status Missing, each with a last-shift log of times and actions only. Dana (PR-02) and Theo (EN-01) are added once they are deactivated. ND-07 shows one status: "On shift" during the shift, "Missing" after the Missing ending (never both in the page). The Team link appears in the HR portal once your details are confirmed. During the shift the Browser opens on the station home page; the HR portal and Team page are reached from the site menu. There is no Staff tab on the Desk.

## 4. Flow, minute by minute

Real time, computed from `ACTS` in `src/data/timings.ts`: Act 2 runs 230 s for 60 shift minutes (3.83 s per minute), Act 3 runs 190 s for 90 shift minutes (2.11 s per minute), Act 4 runs 60 s. Act 0 and Act 1 run at the reader's pace; the times below are what a first-time reader takes. Fast readers finish in about 11 minutes, slow ones in 14.

| Time | Shift clock | Screen | What happens |
|---|---|---|---|
| 0:00 | none (workstation clock 00:52) | Desktop, wallpaper, Dock with Mail badge 1, Desk, Chat, Notes, Files and Trash dimmed. One window open: Mail with the offer email | First frame. Menu bar: logo, "Night Signal", clock, nothing else. The email says who you are tonight, your desk code, "Open the staff portal" and, smaller, "Visit the station site first" |
| 0:15 | none | Browser opens (Mail stays behind) | The station site: Home, Archive transcripts that end oddly, Send a letter. Optional |
| 0:30 | none | Browser: staff portal | Confirm your details, one press per field: name (typed), address, commute, cat (name typed), coat, spare key, emergency contact, start. The Team link appears |
| 1:15 | none | Browser: desk sign-in | Type the desk code. A sound card appears: "This shift is easier with headphones." Turn sound on, or Keep it quiet (asked once) |
| 1:20 | 01:00 | Browser and Mail close. Desk and Chat open | Menu clock changes to the shift time. The dimmed Dock items light up. Dock dots under Desk and Chat. Dana says hello |
| 1:22 | 01:00 | Banner: Chat, R. (deactivated), handoff-notes.txt, 1 file | The first message in Chat, time 04:44. Dock badge on Chat |
| 1:30 to 4:00 | 01:00 to 02:00 | Act 1, off air | Press the file: a 0.9 s download, then it opens in Notes. Read it. Five letters at your own pace; the clock moves one step per finished letter. The slot is shown grey with no bar. Dana: "Keep that filled when we go live." Theo and Vic say hello. Teaches hover reading and rule R2. No exposure is possible |
| 4:00 | 02:00 | Act 2, on air | The ON AIR light lights in the Desk window header. Chime. The inbox scrolls by itself. The slot bar (25 s) drains. The listener count appears. The mic meter matters now |
| 4:57 | 02:15 | Act 2 | M.'s mail arrives if it has not already (banner) |
| 6:14 | 02:35 | Act 2 | K.'s file arrives in Chat if it has not already (banner) |
| 7:12 | 02:50 | Act 2 | J.'s file arrives in Downloads if it has not already (banner) |
| 7:42 | 02:58 | Act 2 | S.'s file arrives in Downloads if it has not already (banner) |
| 7:50 | 03:00 | Act 3 | Slot bar 20 s. About 22 letters, about 50% wrong. Letters sent 03:00 to 03:33 are not from listeners. From here notes and file moves give a badge only |
| 8:28 | 03:18 | Act 3 | Theo: the broadcast delay is four minutes longer than it was |
| 8:53 | 03:30 | Act 3 | A Vic room appears in Chat with a badge: "Sorry, I never caught it properly. What's your name?" The reply box is in that room. Not answering costs nothing |
| 9:14 | 03:40 | Act 3 | D.'s file reaches the Trash if it has not already (badge only: the Trash icon turns full) |
| 9:35 | 03:50 | Act 3 | The duplicate letter arrives. Its second copy has a different "sent from" |
| 11:00 | 04:30 | Act 4 | The inbox, slot and bar stop. One letter, from 4B. Vic: "This one's for you." Dana: "Need one more." R. (deactivated): "If it's read, there are two of you." Two choices: Reject, then Sign out, or Approve |

Beside the 4B letter (and on the Home ending page) sits the night window: the flat's lit window seen from the street, hand-drawn as SVG paths (3:4 portrait, 12rem wide). An old staggered-brick wall with a few peeled plaster patches, a lintel on two scroll brackets, a tall double-hung sash with a middle rail over a deep stone sill. Inside the lit room: crown molding, a heavy striped curtain on the left, a floor lamp with a flared shade and turned stem, a door frame at the far right, and Miso, a grey cat with pointed ears, whiskers and two glinting eyes, sitting on the inner sill with her tail curled round her paws. Behind her stands an adult in a long belted trench coat (raised collar, lapels, buttons, cuffs, short tousled hair, face in shadow), about two thirds of the window high. The lamp glow breathes very slowly and Miso's tail moves once about every 8 s (none under reduced motion). It follows the desktop era: 2026 warm and calm (navy-black brick, amber lamplight, no person); 1998 posterised colours with an ordered dither, no person; 1986 amber outlines on near-black, the person only a barely visible coat outline; 1974 everything deep red, the person fully visible and Miso's eyes glinting. Without a desktop around it (the Home ending) it shows the 2026 look. Inline SVG and CSS only, ids from useId so two copies never clash (`src/ui/NightWindow.tsx`, `src/ui/nightWindow.css`).
| 12:00 to 12:45 | 04:44 | Ending | Section 11 |

If the shift ends in Missing, the next desk code signs in at the start of the same act (section 12).

## 5. The Desk app

One window, built to read as radio studio software (a playout log), not as an email client. The title bar reads "Studio B · Letter desk · ND-07" (the desk code follows the shift: ND-08 after a retry). Inside: the letter log on the left, letter in the centre, Next-on-air slot above the letter. The window header shows, left to right: the studio name and desk code, the ON AIR light (off until 02:00, lit during Acts 2 and 3, off at every ending), the listener count (from 02:00 until an ending; the word "Listening" is read by screen readers only), the desk-mic meter (12 segments, green, amber, red; there from sign-in until an ending), a small clock wheel and "Shift 02:14". The menu bar has none of these.

- **Header and clock wheel.** The wheel is a dial for the whole 01:00 to 05:00 shift. A hand sits at the shift clock, an arc fills as time passes, and the 04:45 mark is red. It is decoration; the "Shift hh:mm" text carries the time for screen readers.
- **Letter log.** Each row is a log line: a hard sent time in monospace, a read length (m:ss, estimated from the line count), the sender, a status chip, and the first line. Newest sent time on top. Chips: New (waiting in the log), Next (in the slot), Aired (read on air, neutral like the other chips), Held (rejected or pulled back). Under the feed a short fixed list shows the slot letter and the last three aired or held letters; those rows are plain text, not controls. The chips never say which letters are wrong. While on air the feed scrolls by itself, and letters that pass the bottom edge are handled and cannot be scrolled back to. Scrolling up at the edge does not move and is counted. The top letter has a faint highlight (Vic's pick if the slot runs empty).
- **Letter.** Sender, sent time (24 h), sent from, body. Lines with hidden text look like every other line. A small spotlight at the cursor shows the hidden words only where it falls. At most one hidden line per letter. Approve and Reject below.
- **Now reading (on-air caption).** In Acts 2 and 3, when a letter airs from the slot, or Vic picks one on dead air, a caption strip under the slot types out what Vic reads, one line about every 3 s. For a line with a hidden text he reads the hidden text, not the surface text, so the reader finds out afterwards what went on air. {name} and {cat} are filled. With reduced motion each line appears whole. It takes no focus and blocks nothing. No sound reading. Act 4 has its own reading and no caption.
- **Next-on-air slot.** One slot, a draining bar, and the bar's remaining seconds as a large monospace back-timer (0:24, 0:23 ...). In the last five seconds the timer turns into a red plate; it pulses in Act 2 only (never with reduced motion), and in Act 3 it does not pulse. Approve puts a letter in the slot; a second Approve while it is full is refused with a short shake. Reject on the slot pulls the letter back until 3 s before the bar ends. In Act 1 the slot is grey, no bar.
- **Core loop.** Read a letter with the cursor on it, check it against R.'s notes, Approve or Reject, next.

### Pressure 1: the slot
When the bar runs out Vic reads whatever is in the slot. An empty slot is dead air: Vic reads the highlighted top letter himself, and dead air is always exactly +1 exposure.

### Pressure 2: exposure (0 to 5, never shown as a number)
+1 each time:
- A wrong letter is read on air from the slot.
- Dead air.
- The desk is loud: the mic meter stays red for over 1.5 s (pointer over about 1,200 px/s, over 5 presses a second, fast scroll or fast typing; amber warns 1 s before). At most +2 per shift from noise.
- Answering the name question in chat (rule R6).

### Letter content rules
- Real listeners write about the show, songs and their own lives. They never mention the station, the desk or staff, and never write from Hale St.
- Between 03:00 and 03:33, at least 1 in 3 letters is a real listener sent outside that window.
- Exactly one duplicate, at 03:50, outside the window, so R4 alone decides it. No other duplicates.
- At most 2 wrong letters in a row at the top of the inbox in Acts 2 and 3.
- One Act 3 wrong letter passes every rule R2 to R9 (Aldous P., Eastfield, sent 04:11, tagged R1): its weather line repeats the 9 Nov archive transcript word for word, and its hidden line gives the date. Airing it counts as any wrong letter.
- No letter in the inbox comes from a former night-desk worker. They speak only in their notes (section 8). The 02:27 letter from Canal Row is from "Anonymous". It says "It is the same at the desk, I think. The lamp, the chair, the mic." (this line mentions the desk, so R2 applies), has the hidden line behind "Keep your hands slow.", and ends "I only wanted someone to know it is lit."
- After your first rejection on air, one letter arrives: "Thank you for reading me."

| Act | Clock | Real | Bar | Letters | Wrong |
|---|---|---|---|---|---|
| 1 | 01:00 to 02:00 | 2:30 | none | 5, own pace | 1 of 5 |
| 2 | 02:00 to 03:00 | 3:50 | 25 s | about 18 | about 35% |
| 3 | 03:00 to 04:30 | 3:10 | 20 s | about 22 | about 50% |
| 4 | 04:30 to 04:44 | 1:00 | none | 1 | none |

## 6. Chat

Chat is a messenger: a room list on the left (round initial avatar, room name, last line, time, unread count) and the open room on the right (header with avatar, name and a status line, "online" or "deactivated"; message bubbles with a shift time in each; a "Tonight" chip; a composer bar). Consecutive lines from one sender are grouped. Lines fire once at a clock time or on an event. The script lives in `src/data/chat.ts`; `roomOf` in `src/state/chatFeed.ts` decides the room.

| Room | Holds | Appears |
|---|---|---|
| # night-desk | Dana, Theo and Vic's channel lines, Theo's echo lines, R.'s Act 4 line (everything that is not a direct message and not a file) | Always. The default room |
| R. (deactivated) | R.'s `handoff-notes.txt` card (0.9 s download, opens Notes, loses R7 then R4 on reopen, "This message was deleted." after the third close) | When the note is delivered |
| K. (deactivated) | K.'s `handoff-ND-05.txt` card | When that note is delivered |
| Vic | Direct messages to the reader only: Vic's name question (rule R6) and the reply box | When its first line arrives (Act 3, 03:30) |
| Dana, Theo | The contamination burst lines of that colleague (restrained, run-together and wrong-fact lines; no laughter; the burst calls the reader by {name}, the first time anyone at the station does). Once they are deactivated the room is greyed and named "(deactivated)"; in # night-desk their name turns grey and their earlier lines stay (the replaced line is unchanged) | When their burst starts |

Unread: each room shows a count of lines not yet read; opening a room marks it read; the Dock Chat badge is the total. Nothing switches rooms by itself, not even Vic's question: the Vic room gets a badge and the Dock lights. A banner about a chat file (R., K.) opens Chat on that room. Only the open room is a polite live region. The room list is a list of buttons; the open one has `aria-current`. The reply box exists only in the Vic room while a question is waiting; other rooms show "Read only". Era decay follows the tokens: 2026 round bubbles, 1998 square bevelled bubbles, 1986 amber lines with a ">" prefix and no bubble, 1974 red and square.

| When | Who | Line |
|---|---|---|
| Sign-in | Dana | "Hi, welcome. I'm Dana, I produce. Don't worry about the first night." |
| Sign-in | Dana | "R. had this desk before you. They might have left you something." |
| Sign-in | R. (deactivated) | File: handoff-notes.txt, 04:44 |
| 01:03 | Dana | "Keep that filled when we go live." |
| 01:08 | Theo | "Theo, engineering. If the desk mic hums, that's normal. I can't fix it." |
| 01:16 | Vic | "Good evening. I am so glad someone is here." |
| 01:38 | Theo | "Odd. The meter says we have one more listener than the transmitter does." |
| 02:00 | Dana | "We're live. Keep it moving." |
| First dead air | Dana | "That happens. Nobody noticed. Try to keep the slot filled, that's all." |
| First wrong letter on air, about 20 to 40 s later (10 shift minutes), once | Vic | "Oh, that was a nice one. Thank you. More like that, if you have them." |
| 02:22 | Theo | "Carrier has a hiss on it I did not put there. It is gone when I check." |
| 02:44 | Theo | "Listener count just went up by one and I can't find where it came from." |
| 03:00 | Dana | "Can't talk, the phones are lit. Slot, please." |
| 03:18 | Theo | "The broadcast delay is four minutes longer than it was. I did not change it." |
| 03:30 | Vic | "Sorry, I never caught it properly. What's your name?" (reply box) |
| 04:05 | Theo | "Nothing to report." |
| Act 4 | Vic, Dana, R. | "This one's for you." / "Need one more." / "If it's read, there are two of you." |

K.'s note also arrives in Chat (section 8). Vic never goes quiet and is never deactivated.

## 7. R.'s handoff notes and the rules

### How the file works
The first message in Chat, from "R. (deactivated)", time 04:44, is `handoff-notes.txt`. A banner announces it at 01:00.

1. First press: the card shows "Downloading..." for 0.9 s. The file lands in Files, Downloads, and opens in Notes.
2. Every reopen loses one rule from the page. The second open loses R7. The third open loses R4. Opening from the chat card, from Downloads or from a banner all count, but only when R.'s page is not already on screen (a second press on the card while it is open does nothing). A close is counted only when the Notes window is closed while R.'s page is on screen. While R.'s page is on screen, no other file can open in Notes: the press answers "Not now.", and a banner for another note points to Files instead of Notes.
3. When the Notes window is closed after the third open, the chat message is replaced by "This message was deleted." The file leaves Downloads and lands in Trash. In Acts 1 and 2 a banner (Trash / "handoff-notes.txt moved to Trash.") shows; later only the Dock Trash icon turns full.
4. The Trash copy is 0 KB. It opens as an empty page. It cannot be put back. Emptying the Trash does nothing the reader can see. The rules are never recoverable, so R4 and R7 are lost for good.
5. R8 and R9 are never lost.

Reduced motion: the download is instant; nothing else changes.

### The page
**Night desk handoff, from R. (ND-06)**

Shift 01:00-04:44. Approve sends a letter to the slot. Reject archives it. Vic needs a letter in the slot when the bar runs out. If it is empty, he picks one himself. Dana produces. Theo is engineering. The desk mic is always on (Theo can't fix it).

Stuff the manual doesn't cover:

| Rule | Text | Comment (shows only under the cursor or on keyboard focus) |
|---|---|---|
| R1 | Read every letter with your cursor on it. Some lines only say what they say when you're looking. | |
| R2 | If a letter mentions the desk, whoever is at it, or anyone at the station, reject it. Listeners don't know we exist. | |
| R3 | Letters sent between 03:00 and 03:33 aren't from listeners. Reject. Some will be from people you want to believe. | R.: "My sister wrote at 03:12. It wasn't her." |
| R4 | Don't go back up the inbox. If you see the same letter twice, the second one isn't the same letter. | |
| R5 | Keep the desk quiet. They listen to the show, and the mic is on. | R.: "Slow hands. I mean it." |
| R6 | Nobody at the station will ask your name in chat. They know it. If someone asks, don't answer. | |
| R7 | ~~Vic is nice.~~ | R.: "Vic reads whatever you give him." |
| R8 | If a letter comes from your address, it isn't from you. Don't approve it. | |
| R9 | Sign out before 04:45. | |

Last comment, stamped tonight 01:00: R.: "You're doing fine."

## 8. Predecessor notes

Every former night-desk worker left a note for the next desk: ND-01 for ND-02, ND-02 for ND-03, and so on. ND-06 is R., and R.'s note is the handoff above. The other five arrive as the shift goes on. They are the only place the former workers speak. After a Missing ending, ND-07 leaves a sixth note for whoever sits down next.

### One system
- The Team page (roster) holds the system's side: times and actions, no explanation.
- The notes hold the person's side: short, plain, written to one person.
- Each note repeats one fact from its author's log (the time or the number), so the two can be checked against each other.
- Every log for ND-01 to ND-05 ends with `04:45 File changed.` Every note file from ND-01 to ND-05 reads "Last changed 04:45", the minute that does not exist. R.'s file reads 04:44.
- No letter in the inbox comes from former staff. Warning letters are gone; their job is done here.
- No note states a rule that R.'s page does not already state, and none tells you what to do at the 4B letter.

### How a note arrives
A note arrives when any one of its triggers is met. Every note except R.'s and ND-07's also has a fixed shift time, so a careful reader who never makes a mistake still gets all of them. Notes are never required to finish the shift. Reading one while on air costs real time: the bar keeps draining. A note that arrives stays after a Missing ending.

Where each note appears: Chat (file from a deactivated user), Mail, Files (Downloads), Trash. In Acts 1 and 2 an arrival has a banner and a badge. From 03:00 on it has a badge only (Dock badge, and the Trash icon turns full). With `?press=1` or `?act=N` due notes are present with badges and no banner. Because Files and Trash are always in the Dock, every note can be found in every era.

| Author | For | Trigger (any one) | Where it appears | Text (final copy; the line after "hidden:" shows only under the cursor) |
|---|---|---|---|---|
| ND-06 R. | ND-07 (you) | Sign-in | Chat, file `handoff-notes.txt`, time 04:44 | Section 7 |
| ND-01 M. | ND-02 J. | Exposure 2, or 02:15 | Mail. From "M. (deactivated)". To ND-02. Subject "For J." Sent 04:45 | "J.," / "The chair is lower than it looks. Sit anyway." / "I did the night the way I was told. At 04:43 the queue was empty and I took that to mean it was over." / "It was only quiet. Do not wait to be told." (hidden: "I waited. The quiet part is very long.") / "The clock in the corner and the clock on the desk will not always agree. I went by the corner, and I am not there." / "M." |
| ND-05 K. | ND-06 R. | First loud spell (mic red), first echo, or 02:35 | Chat, file `handoff-ND-05.txt`, from "K. (deactivated)", time 04:45 | "R.," / "The desk mic is always open. Theo calls it a hum. It is not a hum." / "I was loud at 02:14 and nothing happened, so I was loud again." / "After that I started answering people before they had finished. I never heard the end of a sentence again." / "Let the others finish their sentences." (hidden: "They finish yours.") / "Keep your hands slow." / "K." |
| ND-02 J. | ND-03 S. | First screen flood, first wrong letter on air, or 02:50 | Files, Downloads, `handoff-ND-02.txt`, source "This computer" | "S.," / "Some lines in a letter say one thing on the page and another when you stay on them." / "I read one aloud to be sure. I have not stopped reading since." / "Read the whole letter before you let it go. Do not say any of it, not even to check." (hidden: "It was in my mouth before I heard it.") / "If the page fills with one sentence, wait. It puts everything back." / "J." |
| ND-03 S. | ND-04 D. | First rise in exposure, or 02:58 | Files, Downloads, `handoff-ND-03.txt` | "D.," / "I signed in with my own name. Everyone does the first time. The desk was polite about it." / "Later someone in the chat asked me what I was called. I took it for a kindness." / "Use your code. They only say the names they have been given." / "If you are asked, leave the box empty. It will wait." (hidden: "It said good morning, Sara. I was not on air.") / "S." |
| ND-04 D. | ND-05 K. | Two scroll-up attempts, or 03:40 | Trash, `handoff-ND-04.txt`, "Deleted 04:45". Badge only if it arrives after 03:00 | "K.," / "Do not go back up the list." / "I went up to look at one I had passed. It was open when I got there. It was not the one I had read." / "Mine was number 12." / "When the same letter comes twice, the second is still waiting for someone to finish the first." (hidden: "I finished it for it.") / "D." |
| ND-07 (you) | The next desk | Desk code 08 or later, at sign-in | Files, Downloads, `handoff-ND-07.txt`. Banner: Files / "handoff-ND-07.txt added." | "To the next desk," / "The lamp is warm when you sit down. It was warm for me too." / "I kept feeling someone behind the chair. I did not turn round, so I cannot say who." (hidden: "I turned round. It was me, reading.") / "The lamp stays on all night. That much is true." / "ND-07" |

Why D.'s note is in the Trash: someone deleted it before it was read. Nothing says who.

ND-07's note says nothing about rules or the 4B letter. It states one wrong thing and one feeling, like the others. It is addressed to "the next desk" so it reads the same for ND-08, ND-09 and later.

Banner copy. A banner has two lines: the app name with the sender, then one line of text. Chat, R. (deactivated): "handoff-notes.txt, 1 file". Chat, K. (deactivated): "handoff-ND-05.txt, 1 file". Mail, M. (deactivated): "For J." Files: "handoff-ND-02.txt added." Files: "handoff-ND-03.txt added." Files: "handoff-ND-07.txt added." Trash: "handoff-ND-04.txt moved to Trash." Trash: "handoff-notes.txt moved to Trash." (third close). Directory: "PR-02 is no longer active." (Dana) and "EN-01 is no longer active." (Theo).

Files window columns. Downloads: Name, Where from, Added. Trash: Name, Deleted. Empty states: "No files." and "Empty."

## 9. Exposure and how it shows

Exposure is never a number. It shows in three ways.

### 9.1 Ladder letters
Every ladder letter mentions the station or the desk, so R2 always applies.

| Exposure | Letter line | Sent from |
|---|---|---|
| 0 | "Hello to whoever is up at the station at this hour. I listen every night. I'm not sure anyone reads these." | Northside |
| 1 | "A person in a yellow coat went in the station's side door at ten to one. I waved. They didn't wave back." | Downtown |
| 2 | "The last 2 bus is empty except for the one from the station in the yellow coat. They get off at Hale & 9th." | Hale St area |
| 3 | "There is a grey cat in the window of 4B. {cat} has been waiting up for the night desk." | Hale St |
| 4 | "The key was under the mat. I let myself in while you were at the desk. {cat} didn't mind. Nobody will notice for a few days." | 212 Hale St |
| 5 | "Hi Vic. It's {name}, from 4B. I got home early tonight. {cat} was waiting by the door. I think I'll stay in. You can tell the desk they don't need to come back." Sent now, signed {name}. Vic reads it at once. Missing | 212 Hale St, Apt 4B |

### 9.2 Era decay of the whole desktop
Each exposure moves the whole desktop one era back: menu bar, Dock, wallpaper and window frames. It never comes forward in a shift. The falls to 1998 and 1986 play a 650 ms break (red bands, shake, colour tear); the fall to 1974 is a hard cut to black for 400 ms. Under reduced motion the era swaps with no break. A new desk code starts at the era of the act's starting exposure.

| Exposure | Era | Menu bar | Dock | Wallpaper | Window frames and buttons |
|---|---|---|---|---|---|
| 0 | 2026 | Frosted white, rounded, weekday in the clock | Floating, rounded, soft icons | Night scene, clean gradients: town, hill, radio tower, one lit window (4B) | Rounded, soft shadow, three grey round buttons |
| 1 | 1998 | Grey bevelled bar, clock in a sunken box | A flat strip along the bottom, 16-colour glyphs | Same scene, few colours, Bayer dither | Square bevels, blue title bar, square buttons |
| 2 | 1986 | One amber text line, clock in brackets | A text row: `1 Mail  2 Browser  3 Desk ...` | Same scene as amber outlines on black, scanlines | Dashed boxes, amber glow, `[x]` |
| 3-4 | 1974 | Red, letters drop out of labels | Mail and Browser vanish from the Dock: gaps that appear again under the cursor spotlight or keyboard focus. Desk, Chat, Notes, Files and Trash stay | Same scene in red, torn bands, 4B drawn large with a cat and a person in the window | Torn bands, crushed headings. Letters and clocks stay readable |

From 1986 on, Close on Chat answers "Not now." as the Desk always does.

### 9.2a Motion decays with the era
One idea: the machine's motion wears out with the desktop. Windows, the Dock and the Browser each move the way their era's machine did. Under reduced motion every row is "instant, nothing else": no grow, flash, draw, tear, bounce, blink, delay or ignored press.

| Era | Window opens / closes | Window comes forward | Dock press | Browser page change |
|---|---|---|---|---|
| 0 (2026) | Grows from its Dock icon (scale 0.94 to 1 with a fade, 200 ms); closing shrinks back to the icon (150 ms) | The shadow lifts | The icon bounces once (6 px, 300 ms) | A thin loading bar under the address bar, 400 ms |
| 1 (1998) | No easing: it pops in, and the frame flashes an outline once (120 ms). Closing is instant | Instant | No bounce; the icon looks pressed (160 ms) | A wait cursor over the Browser for 400 ms; the page is there at once |
| 2 (1986) | Drawn top to bottom in 10 steps (300 ms); closing wipes up (300 ms) | Instant | The label blinks once (400 ms) | The page prints line by line, 400 ms |
| 3 (1974) | Opens 250 ms late, torn and red for 250 ms, then settles; closing tears out (200 ms) | Every third time, one frame of jitter (50 ms) | Every 5th press of Mail, Browser, Notes, Files or Trash does nothing; the next one works. Never the Desk or Chat icon, never while the screen is locked by a flood | The page is half broken for 300 ms, then whole |

A closing window stays on screen (inert, hidden from screen readers) until its close motion ends, then goes. Focus moves to its Dock icon at once, as before. The Desk, input and Escape are never delayed by motion.

### 9.2b Scene B: a second Browser window
When exposure rises to 3 during play, once per shift, a second Browser window opens by itself, with no banner. It never opens before sign-in or on a `?act` jump. It sits over the Chat and Notes column, to the right of the Desk window (x 66 to 97 percent of the stage), so it never covers the open letter or the Reject and Approve buttons. Its details are compact enough that the last line shows without scrolling at 1366x768 and 1440x900 and is titled "Browser - Staff portal". Its address bar reads `staff.nightsignal.fm`. It shows the person's own confirmed details, read only: name, 212 Hale Street Apt 4B, the Line 2 bus to Hale & 9th, the cat, the yellow raincoat, the key under the mat, emergency contact "None on file." Its last line is "Last confirmed 04:45." It opens with the era 3 motion (instantly under reduced motion) and takes keyboard focus once, unless a text field has it. F6 reaches it and Escape closes it. It does not come back in that shift. While both Browser windows are open the Browser Dock item shows two running dots.

### 9.3 The two clocks
The menu-bar clock is the workstation clock. The shift clock is in the Desk window header, and it is the only one that decides the ending.

| Exposure | Menu-bar clock |
|---|---|
| 0, 1 | Same as the shift clock |
| 2 | 7 minutes ahead, never past 04:45 |
| 3, 4 | Reads 04:45 and stays there |

The shift clock keeps running, and nothing happens at 04:45 on the menu bar. M.'s note arrives when exposure first reaches 2, the moment the two clocks first differ, and says which clock he trusted.

Also: the listener count rises by 1 per exposure.

## 10. The three mechanics, in the desktop

| Mechanic | What happens | Where it shows |
|---|---|---|
| Contamination | A wrong letter read from the slot garbles Dana, then Theo, for about 6 s. Each is then deactivated like R. and added to the Team page as Missing. Vic never | Chat window. A banner, Directory: "PR-02 is no longer active." about 1.5 s after the burst |
| Hidden-line flood | Approving a letter whose hidden line was never revealed fills every character on the whole desktop (menu bar, Dock, every window) with that line, then restores. Max 3 per shift, no exposure. Input locks and the shift clock pauses | The whole screen. Banners wait until it ends |
| Broadcast delay (echo) | Presses and keys during a red mic meter replay 7 s later on the mic meter and the ON AIR light (and sound if on). Theo notices. Max 3 per shift, no exposure | The Desk header. Theo in Chat |

Details of timing and limits are in `src/data/timings.ts`. Reduced motion: flood swaps once and holds 2 s; echo changes with no flicker; contamination has no animation.

## 11. Endings

Checked in this order. After the last choice every window closes, the Dock dots go out, and the workstation is quiet for 2.5 s. Then one Browser window opens on a station page. The desktop stays in its last era.

| Ending | Condition | What you see |
|---|---|---|
| Missing | Exposure reached 5, or you approved the 4B letter, or the shift clock reached 04:45 | Vic reads the letter. After the silence, the Browser opens the Team page. ND-07 reads Missing. A button "ND-08 sign in" is pinned to the bottom of the Browser window, always in view, and takes keyboard focus when the page appears |
| Home | Rejected the 4B letter, signed out, exposure 2 to 4 | Silence. Browser on Send a letter: "Thanks for your letter, {name}. We'll read it tomorrow night. Tell {cat} goodnight." Button: "Start a new shift" |
| Dead Air | Rejected the 4B letter, signed out, exposure 0 or 1 | Silence. Browser on the Archive: "04:44 [dead air]" then "04:45 [listener count: 1]". 12 s after the Archive appears, one more line is added to tonight's transcript: "04:46 Letter from the desk: "Good morning, {name}."" (it fades in; under reduced motion it just appears). Button: "Start a new shift" |

## 12. Retry, in the world

The shift log ends. The next desk code signs in at the start of the same act, on the same desktop, in the era of that act's starting exposure. Notes that already arrived stay. The shift counters (floods, echoes) stay; deactivated colleagues and ladder letters return to the act-start state. From ND-08 on, `handoff-ND-07.txt` is in Downloads.

## 13. Judge and test paths (never shown in the world)

| Path | Result |
|---|---|
| none | Offer email in Mail, the full flow |
| `?press=1` | Skips Act 0. A ready desk: Desk and Chat windows open, Desk window has keyboard focus once it opens (and never again later), Act 1, default persona (Jamie, Miso), menu clock on shift time, the R. banner appears after 1.2 s. No other window is open. No sound card. The Dock is fully lit. The Browser, if opened, shows the station home page; the Mail window, if opened, shows the offer email with no link |
| `?act=N&exposure=N` | Jump for testing, same windows as `?press=1`, era from the exposure. Scene B (9.2b) does not open on a jump. Notes whose time or condition is already met are present with badges and no banner |

## 14. Words and voice

Plain. Believable. Unsettling by understatement. Short sentences. Present tense. No exclamation marks. The system is polite and never angry. It reads like a real, slightly boring product. Wrong lines state a fact you should not know. Never explain the horror.

In-world text never says: player, level, game, retry, click, save, exposure, quota, segment, act. Desktop and desk words are fine: window, file, folder, trash, download, mail, queue, letter, flag, reply, sign in, sign out, scroll, cursor, press. Logs show only an action and a time. Former staff never say "I worked here"; they write to the next desk and the reader works out the rest. Persona name and cat appear in chat and HR pages from the start, and in letters only from the ladder.

Not used anywhere: Apple logos, icons, fonts or the name macOS. No red, yellow and green window buttons. Own name, own icons, system fonts.

## 15. Accessibility

- **Keyboard.** A "Skip to Desk" link is first. Tab order: menu bar controls, then the Dock, then the windows in a fixed order (Desk, Chat, Notes, Mail, Files, Browser, and the second Browser when it is open), never the visual stacking order. The Dock is a toolbar: arrow keys move, Enter or Space opens or brings the app forward and moves focus into its window. F6 and Shift+F6 cycle open windows. Escape closes the focused window (not the Desk) and returns focus to its Dock icon. Banners never take focus; their app is reached from the Dock badge (Files and Trash are always in the Dock).
- **Focus and covering.** A window that gets keyboard focus comes to the front. A window fully covered by another is `inert`, so Tab never lands in something you cannot see.
- **Windows** are labelled regions. Two of the round buttons are decoration (`span aria-hidden`); Close is a real button. Where Close answers "Not now.", it stays a button with `aria-disabled` and the answer is announced.
- **Era decay** never changes order or labels. The Mail and Browser Dock items that vanish in 1974 show on focus and under the cursor. Text and clocks stay at least 4.5:1 against their background in every era.
- **Reduced motion.** No window open or close motion, no Dock bounce or flash, no page-change effect, no delayed open, no ignored Dock press (section 9.2a), no banner slide, no era break, no inbox auto-scroll (new letters appear in place; the bar still runs), instant hover reveal, instant download. Banners stay 10 s.
- **Screen readers.** Banners and the "Not now." answer use a polite live region. Hidden lines are read from a visually hidden label as they are today. The flood announces its text once.
- **Small screens** (under 1100 px) show the best-on-desktop note and the Desk window only.

## 16. Performance limits

- 60 fps on a mid laptop with five windows open and the desk on air.
- Windows never move or resize: no layout work per frame. The cursor spotlight and mic meter write CSS variables; nothing re-renders per mouse move.
- Blur (backdrop-filter) is used only on the menu bar and the Dock in the first era. Not on windows. Off in every later era.
- The wallpaper is one static inline SVG drawn in code from a fixed seed (`src/shell/wallpaper*`), restyled per era. Only the tower light and a few stars animate (opacity); reduced motion stops both. No images, audio or font files.
- Era change flips one attribute on the desktop root. `--noise` is written in steps of 0.1, not on every change. Check long frames with the Browser open as well.
- Menu clock re-renders once a minute. The flood clone covers the whole desktop: at most 2,500 text nodes with Desk, Chat, Notes and the Browser (Archive page) open, checked by a test. If it is over, only the three focused windows are cloned.
- One banner in the DOM at a time.

## 17. Demo video (under 3 minutes, 5 shots plus a close)

No copyrighted audio. Hold shots 1 and 4 for 3 seconds. Check every frame for anything that looks like another company's OS before posting.

| Shot | Time | What is on screen |
|---|---|---|
| 1 | 0:00 to 0:20 | The bare desktop. Mail badge. The offer email. Move to "Open the staff portal". Hold on the whole desktop first |
| 2 | 0:20 to 0:45 | Browser: confirm address, bus, cat, coat. Sign in, press "Keep it quiet" |
| 3 | 0:45 to 1:15 | Desk and Chat open. Banner from R. Press the file, 0.9 s download, Notes opens. Hover shows a comment. In a letter, the spotlight shows a hidden line |
| 4 | 1:15 to 1:50 | On air: ON AIR lights in the Desk header, inbox scrolls, the mic meter goes red, text breaks. The desktop falls to 1998 with the 650 ms break. Hold |
| 5 | 1:50 to 2:25 | 1986, then 1974. The menu clock reads 04:45 while the Desk header reads "Shift 03:10". The Trash icon turns full: a note arrived there. Open it |
| 6 | 2:25 to 2:50 | The 4B letter, Vic reads it, the Browser opens the Team page, ND-07 changes to Missing |

## 18. Scope

Everything in this document is built. Nothing is cut in advance. If the 12/3 00:00 check fails (Desk and Chat running inside window frames on the agents' branches), the fallback is to submit the live v6 build, which already has the offer email first.

## The computer notices you (scare pass)

- Tab title: "Night Signal FM"; while the tab is hidden during the shift it reads "Studio B - still on air". After 20 s or more hidden, one Directory banner from "ND-06 (deactivated)": "Desk idle 00:41. Nobody signed out." (the real hidden time). No game state changes; no permissions.
- Return visit: localStorage `deadair.last` holds the last ending and desk code. The offer email becomes "Re: Your first night shift", sent 23:52, "Your details are already confirmed.", "Your desk code is ND-07. It is the same code as before.", then one line: Missing "The last night desk has not signed out." / Home "The last night desk signed out at 04:45." / Dead Air "The last night desk signed out. The slot was empty until morning." `?press=1` and a first visit show the original. `?forget=1` clears it. newShift and retry do not.
- Sound: Act 1 room tone (sound on only); 8 s of total silence at the end of Act 3, before the 4B letter appears (the menu-bar clock keeps going).
- Confirming the Address row on the staff portal darkens the lit 4B window for 1.5 s, once per shift (instant under reduced motion).
