# Dead Air -- game design (v7)

Source of truth for what the game is. Technical design: `docs/design-v7-desktop.md`. Build plan: `docs/plan.md`.
Kiroween 2026, Devpost Costume Contest. English UI. Browser only. About 11 minutes.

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

The whole game happens on one computer: the night-desk workstation of Night Signal FM. Its system is called Night Signal Workstation (menu title "Workstation"). It has its own logo (a ring with a red dot), its own icons (drawn in CSS and inline SVG) and system fonts only. It borrows general desktop habits: a menu bar with a clock, a Dock of apps along the bottom, windows with a title bar and three round buttons, notification banners. Nothing is copied from any real operating system.

### 3.1 Screen layout (reference 1440 x 900)

```
+-------------------------------------------------------------------------------------+
| (o) Desk   File View Help          [mic ||||] ON AIR (*)  Listening 1,279  snd ND-07 Thu 02:00 |  menu bar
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
- During the shift the Desk window sits on the left. Chat, Notes, Mail and Files open stacked in the right column, so reading a note never covers the Desk. Only the Browser is large and covers the Desk. Reading costs attention, not space.
- Below 900 px wide the Desk window fills the screen, the Dock is hidden, and a "best on desktop" note shows. Nothing breaks.

### 3.2 Menu bar

| Item | Shows |
|---|---|
| Left | Ring logo, name of the focused app (bold), then File, View, Help as plain labels (not interactive) |
| Mic | The desk-mic meter (12 segments, green, amber, red). It is the "microphone in use" mark of this computer. Always visible from sign-in |
| ON AIR | A light and the words ON AIR. Off until 02:00. Lit during Acts 2 and 3 |
| Listening | The live listener count. Shown from 02:00 |
| Sound | The sound toggle (a small speaker button) |
| Desk code | ND-07 (next code after each Missing) |
| Clock | Weekday and time, for example "Thu 02:00". This is the workstation clock. It is not the shift clock (section 9) |

### 3.3 Dock

Seven items, always in this order: Mail, Browser, Desk, Chat, Notes, a divider, Files (opens Downloads), Trash. Open apps have a dot. Badges show unread: Mail (unread mail), Chat (unread messages), Files (files that arrived and have not been opened). Trash shows full or empty. Mouse and keyboard order never change, in any era.

### 3.4 Windows

Title bar with the app name and file or page name. Three round buttons at the left, all plain grey in the first era. Only Close works. The other two are decoration.

| Window | Closes | Notes |
|---|---|---|
| Desk | Never. Close answers "Not now." | The shift software. It is the only window that must stay |
| Chat | Yes, until the desktop reaches its third era. After that, "Not now." | Closing hides it. New messages light the Dock badge |
| Mail, Browser, Files | Yes | The Browser remembers its last page |
| Notes | Yes | Closing R.'s file counts toward its deletion (section 7) |

### 3.5 Notifications

A banner in the top-right corner: app name, sender, one line. It shows for 6 seconds, or until pressed. Pressing it brings that app forward. It never takes keyboard focus. At most one banner at a time; the next waits. During a screen flood banners wait until the flood ends. Banners are announced to screen readers politely.

### 3.6 Apps

| App | Window | What it is for | Content |
|---|---|---|---|
| Mail | Mail | The offer email on the first screen. Later, one note from M. (section 8) | Offer email; one mail from M. (deactivated) |
| Browser | Browser, with an address bar (read-only text) | Station site, staff portal, desk sign-in, the Team page | `nightsignal.fm` (Home, Archive, Send a letter), `staff.nightsignal.fm` (HR portal, Team), `desk.nightsignal.fm/sign-in` |
| Desk | Desk | The job: inbox, letter, Next-on-air slot, shift clock | Section 5 |
| Chat | Chat, #night-desk | Dana, Theo, Vic, and messages from deactivated users | Section 6 |
| Notes | Notes | Reads a text file. One file at a time | R.'s handoff notes, predecessor notes |
| Files | Files, with Downloads and Trash | Files that arrived and files that were deleted | Section 8 |

The Team page (HR portal) is the roster: ND-01 to ND-06, status Missing, each with a last-shift log of times and actions only. Dana (PR-02) and Theo (EN-01) are added once they are deactivated. ND-07 shows "On shift", and "Missing" at the end. The Team link appears in the HR portal once your details are confirmed, and the Browser keeps it open to reach later in the shift. There is no Staff tab on the Desk.

## 4. Flow, minute by minute

Real time. Acts 2 and 3 are fixed at 230 s and 190 s. Act 0 and Act 1 run at the reader's pace; the times below are what a first-time reader takes. A fast reader finishes in about 10 minutes, a slow one in 12.

| Time | Shift clock | Screen | What happens |
|---|---|---|---|
| 0:00 | none (workstation clock 00:52) | Desktop, wallpaper, Dock with Mail badge 1. One window open: Mail with the offer email | First frame. Menu bar: logo, clock, nothing else. The email says who you are tonight, your desk code, "Open the staff portal" and, smaller, "Visit the station site first" |
| 0:15 | none | Browser opens (Mail stays behind) | The station site: Home, Archive transcripts that end oddly, Send a letter. Optional |
| 0:30 | none | Browser: staff portal | Confirm your details, one press per field: name (typed), address, commute, cat (name typed), coat, spare key, emergency contact, start. The Team link appears |
| 1:15 | none | Browser: desk sign-in | Type the desk code. A sound card appears: "This shift is easier with headphones." Turn sound on, or Keep it quiet (asked once) |
| 1:20 | 01:00 | Browser closes. Desk and Chat open | Menu clock changes to the shift time. Dock dots under Desk and Chat. Dana says hello |
| 1:22 | 01:00 | Banner: Chat, R. (deactivated), handoff-notes.txt, 1 file | The first message in Chat, time 04:44. Dock badge on Chat |
| 1:30 to 4:00 | 01:00 to 02:00 | Act 1, off air | Press the file: a 0.9 s download, then it opens in Notes. Read it. Five letters at your own pace; the clock moves one step per finished letter. The slot is shown grey with no bar. Dana: "Keep that filled when we go live." Theo and Vic say hello. Teaches hover reading and rule R2. No exposure is possible |
| 4:00 | 02:00 | Act 2, on air | The ON AIR light lights in the menu bar. Chime. The inbox scrolls by itself. The slot bar (25 s) drains. The listener count appears. The mic meter matters now |
| 4:00 to 7:50 | 02:00 to 03:00 | Act 2 | About 18 letters, about 35% wrong. Ladder letters begin when exposure rises. Notes arrive (section 8): M. at the first dead air or 02:15, K. at the first loud spell or 02:35, J. at the first screen flood, the first wrong letter on air, or 02:50 |
| 7:50 | 03:00 | Act 3 | Slot bar 20 s. About 22 letters, about 50% wrong. Letters sent 03:00 to 03:33 are not from listeners |
| 8:30 | 03:10 | Act 3 | S.'s note arrives in Files (or earlier if exposure has risen) |
| 9:10 | 03:30 | Act 3 | Vic in chat: "Sorry, I never caught it properly. What's your name?" A reply box appears. Not answering costs nothing |
| 9:20 | 03:50 | Act 3 | The duplicate letter arrives. Its second copy has a different "sent from" |
| 9:30 | 03:52 | Act 3 | D.'s note appears in the Trash, after a scroll-up attempt or by 03:52 |
| 10:45 | 04:30 | Act 4 | The inbox, slot and bar stop. One letter, from 4B. Vic: "This one's for you." Dana: "Need one more." R. (deactivated): "If it's read, there are two of you." Two choices: Reject, then Sign out, or Approve |
| 11:00 to 11:45 | 04:44 | Ending | Section 11 |

If the shift ends in Missing, the next desk code signs in at the start of the same act (section 12).

## 5. The Desk app

One window. Inside: inbox on the left, letter in the centre, Next-on-air slot above the letter. The shift clock shows in the window header as "Shift 02:14". The ON AIR light, mic meter and listener count live in the menu bar.

- **Inbox.** New letters enter at the top. While on air the list scrolls by itself, and letters that pass the bottom edge are handled and cannot be scrolled back to. Scrolling up at the edge does not move and is counted. The top letter has a faint highlight (Vic's pick if the slot runs empty).
- **Letter.** Sender, sent time (24 h), sent from, body. Lines with hidden text look like every other line. A small spotlight at the cursor shows the hidden words only where it falls. At most one hidden line per letter. Approve and Reject below.
- **Next-on-air slot.** One slot and a draining bar. Approve puts a letter in the slot; a second Approve while it is full is refused with a short shake. Reject on the slot pulls the letter back until 3 s before the bar ends. In Act 1 the slot is grey, no bar.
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
- No letter in the inbox comes from a former night-desk worker. They speak only in their notes (section 8). The 02:27 letter from Canal Row is an anonymous listener who describes the lamp and ends "I only wanted someone to know it is lit."
- After your first rejection on air, one letter arrives: "Thank you for reading me."

| Act | Clock | Real | Bar | Letters | Wrong |
|---|---|---|---|---|---|
| 1 | 01:00 to 02:00 | 2:30 | none | 5, own pace | 1 of 5 |
| 2 | 02:00 to 03:00 | 3:50 | 25 s | about 18 | about 35% |
| 3 | 03:00 to 04:30 | 3:10 | 20 s | about 22 | about 50% |
| 4 | 04:30 to 04:44 | 1:00 | none | 1 | none |

## 6. Chat

One window, #night-desk, with Dana, Theo and Vic, plus messages from deactivated users. Lines fire once at a clock time or on an event. The script lives in `src/data/chat.ts`.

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
| First wrong letter on air | Vic | "Oh, that was a nice one. Thank you. More like that, if you have them." |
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
2. Every reopen loses one rule from the page. The second open loses R7. The third open loses R4. Opening from the chat card, from Downloads or from the Notes window all count. Opening another file in Notes while R.'s is on screen counts as closing it.
3. When the window with the third open is closed, the chat message is replaced by "This message was deleted." The file leaves Downloads and lands in Trash. A banner (Trash / "handoff-notes.txt moved to Trash.") shows, and the Dock Trash icon turns full.
4. The Trash copy is 0 KB. It opens as an empty page. It cannot be put back. Emptying the Trash does nothing the reader can see. The rules are never recoverable, so R4 and R7 are lost for good.
5. R8 and R9 are never lost.

Reduced motion: the download is instant; nothing else changes.

### The page
**Night desk handoff, from R. (ND-06)**

Shift 01:00-04:44. Approve sends a letter to the slot. Reject archives it. Vic needs a letter in the slot when the bar runs out. If it is empty, he picks one himself. He never picks a good one. Dana produces. Theo is engineering. The desk mic is always on (Theo can't fix it).

Stuff the manual doesn't cover:

| Rule | Text | Comment (shows only under the cursor or on keyboard focus) |
|---|---|---|
| R1 | Read every letter with your cursor on it. Some lines only say what they say when you're looking. | |
| R2 | If a letter mentions the desk, whoever is at it, or anyone at the station, reject it. Listeners don't know we exist. | |
| R3 | Letters sent between 03:00 and 03:33 aren't from listeners. Reject. Some will be from people you want to believe. | R.: "My sister wrote at 03:12. It wasn't her." |
| R4 | Don't go back up the inbox. If you see the same letter twice, the second one isn't the same letter. | |
| R5 | Keep the desk quiet. They listen to the show, and the mic is on. | R.: "Slow hands. I mean it." |
| R6 | Nobody at the station will ask your name in chat. They know it. If someone asks, don't answer. | |
| R7 | ~~Vic is nice.~~ | R.: "Vic reads whatever you give him. He likes the wrong ones better." |
| R8 | If a letter comes from your address, it isn't from you. Don't approve it. | |
| R9 | Sign out before 04:45. | |

Last comment, stamped tonight 01:00: R.: "You're doing fine."

## 8. Predecessor notes

Every former night-desk worker left a note for the next desk: ND-01 for ND-02, ND-02 for ND-03, and so on. ND-06 is R., and R.'s note is the handoff above. The other five arrive as the shift goes on. They are the only place the former workers speak.

### One system
- The Team page (roster) holds the system's side: times and actions, no explanation.
- The notes hold the person's side: short, plain, written to one person.
- Each note repeats one fact from its author's log (the time or the number), so the two can be checked against each other.
- Every log for ND-01 to ND-05 ends with `04:45 File changed.` Every note file reads "Last changed 04:45", the minute that does not exist. R.'s file reads 04:44.
- No letter in the inbox comes from former staff. Warning letters are gone; their job is done here.

### How a note arrives
Every arrival has a banner and a badge, so none is silent. Four places are used, so the reader learns to look in each: Chat (file from a deactivated user), Mail, Files (Downloads), Trash. A note needs no action to arrive. It is always readable once it has arrived. A note arrives when its first trigger is met. Every note also has a fixed shift time, so a careful reader who never makes a mistake still gets all of them. A note that arrives stays after a Missing ending.

Notes are never required to finish the shift. Reading one while on air costs real time: the bar keeps draining.

| Author | For | Trigger (any of) | Where it appears | Text (final copy; the line after "hidden:" shows only under the cursor) |
|---|---|---|---|---|
| ND-06 R. | ND-07 (you) | Sign-in | Chat, file `handoff-notes.txt`, time 04:44 | Section 7 |
| ND-01 M. | ND-02 J. | First dead air, or 02:15 | Mail. From "M. (deactivated)". To ND-02. Subject "For J." Sent 04:45 | "J.," / "The chair is lower than it looks. Sit anyway." / "I did the night the way I was told. At 04:43 the queue was empty and I took that to mean it was over." / "It was only quiet. When it is quiet, sign out." / "Do not wait to be told." (hidden: "I waited. The quiet part is very long.") / "The clock in the corner and the clock on the desk will not always agree. I went by the corner." / "M." |
| ND-05 K. | ND-06 R. | First loud spell (mic red) or first echo, or 02:35 | Chat, file `handoff-ND-05.txt`, from "K. (deactivated)", time 04:45 | "R.," / "The desk mic is always open. Theo calls it a hum. It is not a hum." / "I was loud at 02:14 and nothing happened, so I was loud again." / "After that I started answering people before they had finished. I never heard the end of a sentence again." / "Let the others finish their sentences." (hidden: "They finish yours.") / "Keep your hands slow." / "K." |
| ND-02 J. | ND-03 S. | First screen flood, or first wrong letter on air, or 02:50 | Files, Downloads, `handoff-ND-02.txt`, source "This computer" | "S.," / "Some lines in a letter say one thing on the page and another when you stay on them." / "I read one aloud to be sure. I have not stopped reading since." / "Read the whole letter before you let it go. Do not say any of it, not even to check." (hidden: "It was in my mouth before I heard it.") / "If the page fills with one sentence, wait. It puts everything back." / "J." |
| ND-03 S. | ND-04 D. | First rise in exposure, or 03:10 | Files, Downloads, `handoff-ND-03.txt` | "D.," / "I signed in with my own name. Everyone does the first time. The desk was polite about it." / "Later someone in the chat asked me what I was called. I took it for a kindness." / "Use your code. They only say the names they have been given." / "If you are asked, leave the box empty. It will wait." (hidden: "It said good morning, Sara. I was not on air.") / "S." |
| ND-04 D. | ND-05 K. | First scroll-up attempt, or 03:52 | Trash, `handoff-ND-04.txt`, "Deleted 04:45". Banner: Trash / "handoff-ND-04.txt moved to Trash." | "K.," / "Do not go back up the list." / "I went up to look at one I had passed. It was open when I got there. It was not the one I had read." / "Mine was number 12." / "When the same letter comes twice, the second is still waiting for someone to finish the first." (hidden: "I finished it for it.") / "D." |
| ND-07 (you) | ND-08 | Desk code 08 or later (after a Missing ending), at sign-in | Files, Downloads, `handoff-ND-07.txt` | "ND-08," / "I did not get to the end of it." / "Read each letter to the end. Read the one from 4B last, and do not approve it." / "The notes in this folder are right. They were not enough." / "ND-07" |

Why D.'s note is in the Trash: someone deleted it before it was read. Nothing says who.

Banner copy. A banner has two lines: the app name with the sender, then one line of text. Chat, R. (deactivated): "handoff-notes.txt, 1 file". Chat, K. (deactivated): "handoff-ND-05.txt, 1 file". Mail, M. (deactivated): "For J." Files: "handoff-ND-02.txt added." Files: "handoff-ND-03.txt added." Trash: "handoff-ND-04.txt moved to Trash." Trash: "handoff-notes.txt moved to Trash." (third close). Directory: "PR-02 is no longer active." (Dana) and "EN-01 is no longer active." (Theo). Handoff-ND-07: no banner; the file is simply in Downloads with a Files badge.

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
Each exposure moves the whole desktop one era back: menu bar, Dock, wallpaper and window frames. It never comes forward in a shift. Each fall plays a 650 ms break (red bands, shake, colour tear). Under reduced motion the era swaps with no break. A new desk code starts at the era of the act's starting exposure.

| Exposure | Era | Menu bar | Dock | Wallpaper | Window frames and buttons |
|---|---|---|---|---|---|
| 0 | 2026 | Frosted white, rounded, weekday in the clock | Floating, rounded, soft icons | Cool blue gradient | Rounded, soft shadow, three grey round buttons |
| 1 | 1998 | Grey bevelled bar, clock in a sunken box | A flat strip along the bottom, 16-colour glyphs | Flat teal | Square bevels, blue title bar, square buttons |
| 2 | 1986 | One amber text line, clock in brackets | A text row: `1 Mail  2 Browser  3 Desk ...` | Black, scanlines | Dashed boxes, amber glow, `[x]` |
| 3-4 | 1974 | Red, letters drop out of labels | Mail, Browser and Files vanish from the Dock: gaps that appear again under the cursor spotlight or keyboard focus | Dark red, the lit window of 4B | Torn bands, crushed headings. Letters and clocks stay readable |

From the 1986 era, Close on Chat answers "Not now." as the Desk always does.

### 9.3 The two clocks
The menu-bar clock is the workstation clock. The shift clock is in the Desk window header, and it is the only one that decides the ending.

| Exposure | Menu-bar clock |
|---|---|
| 0, 1 | Same as the shift clock |
| 2 | 7 minutes ahead, never past 04:45 |
| 3, 4 | Reads 04:45 and stays there |

The shift clock keeps running, and nothing happens at 04:45 on the menu bar. M.'s note says which clock he trusted.

Also: the listener count rises by 1 per exposure.

## 10. The three mechanics, in the desktop

| Mechanic | What happens | Where it shows |
|---|---|---|
| Contamination | A wrong letter read from the slot garbles Dana, then Theo, for about 6 s. Each is then deactivated like R. and added to the Team page as Missing. Vic never | Chat window. A banner, Directory: "PR-02 is no longer active." about 1.5 s after the burst |
| Hidden-line flood | Approving a letter whose hidden line was never revealed fills every character on the whole desktop (menu bar, Dock, every window) with that line, then restores. Max 3 per shift, no exposure. Input locks and the shift clock pauses | The whole screen. Banners wait until it ends |
| Broadcast delay (echo) | Presses and keys during a red mic meter replay 7 s later on the mic meter and the ON AIR light (and sound if on). Theo notices. Max 3 per shift, no exposure | The menu bar. Theo in Chat |

Details of timing and limits are in `src/data/timings.ts`. Reduced motion: flood swaps once and holds 2 s; echo changes with no flicker; contamination has no animation.

## 11. Endings

Checked in this order. After the last choice every window closes, the Dock dots go out, and the workstation is quiet for 2.5 s. Then one Browser window opens on a station page. The desktop stays in its last era.

| Ending | Condition | What you see |
|---|---|---|
| Missing | Exposure reached 5, or you approved the 4B letter, or the shift clock reached 04:45 | Vic reads the letter. After the silence, the Browser opens the Team page. ND-07 changes to Missing. A button: "ND-08 sign in" |
| Home | Rejected the 4B letter, signed out, exposure 2 to 4 | Silence. Browser on Send a letter: "Thanks for your letter, {name}. We'll read it tomorrow night. Tell {cat} goodnight." Button: "Start a new shift" |
| Dead Air | Rejected the 4B letter, signed out, exposure 0 or 1 | Silence. Browser on the Archive: "04:44 [dead air]" then "04:45 [listener count: 1]". Button: "Start a new shift" |

## 12. Retry, in the world

The shift log ends. The next desk code signs in at the start of the same act, on the same desktop, in the era of that act's starting exposure. Notes that already arrived stay. The shift counters (floods, echoes) stay; deactivated colleagues and ladder letters return to the act-start state. From ND-08 on, `handoff-ND-07.txt` is in Downloads.

## 13. Judge and test paths (never shown in the world)

| Path | Result |
|---|---|
| none | Offer email in Mail, the full flow |
| `?press=1` | Skips Act 0. A ready desk: Desk and Chat windows open, Desk focused, Act 1, default persona (Jamie, Miso), menu clock on shift time, the R. banner appears after 1.2 s. No other window is open. No sound card |
| `?act=N&exposure=N` | Jump for testing, same windows as `?press=1`, era from the exposure. Notes whose time or condition is already met are present silently, with no banner. Badges still show |

## 14. Words and voice

Plain. Believable. Unsettling by understatement. Short sentences. Present tense. No exclamation marks. The system is polite and never angry. It reads like a real, slightly boring product. Wrong lines state a fact you should not know. Never explain the horror.

In-world text never says: player, level, game, retry, click, save, exposure, quota, segment, act. Desktop and desk words are fine: window, file, folder, trash, download, mail, queue, letter, flag, reply, sign in, sign out, scroll, cursor, press. Logs show only an action and a time. Former staff never say "I worked here"; they write to the next desk and the reader works out the rest. Persona name and cat appear in chat and HR pages from the start, and in letters only from the ladder.

Not used anywhere: Apple logos, icons, fonts or the name macOS. No red, yellow and green window buttons. Own name, own icons, system fonts.

## 15. Accessibility

- **Keyboard.** A "Skip to Desk" link is first. Tab order: menu bar controls, then the Dock, then the windows in a fixed order (Desk, Chat, Notes, Mail, Files, Browser), never the visual stacking order. The Dock is a toolbar: arrow keys move, Enter or Space opens or brings the app forward and moves focus into its window. F6 and Shift+F6 cycle open windows. Escape closes the focused window (not the Desk) and returns focus to its Dock icon. Banners never take focus; their app is reached from the Dock badge.
- **Windows** are labelled regions. The three round buttons are decoration except Close, which is a real button. Where Close answers "Not now.", it stays a button with `aria-disabled` and the answer is announced.
- **Era decay** never changes order or labels. Hidden Dock items in the last era show on focus and under the cursor. Text and clocks stay at least 4.5:1 against their background in every era.
- **Reduced motion.** No window open animation, no banner slide, no era break, no inbox auto-scroll (new letters appear in place; the bar still runs), instant hover reveal, instant download. Banners stay 10 s.
- **Screen readers.** Banners and the "Not now." answer use a polite live region. Hidden lines are read from a visually hidden label as they are today. The flood announces its text once.
- **Mobile** shows the best-on-desktop note and the Desk window only.

## 16. Performance limits

- 60 fps on a mid laptop with five windows open and the desk on air.
- Windows never move or resize: no layout work per frame. The cursor spotlight and mic meter write CSS variables; nothing re-renders per mouse move.
- Blur (backdrop-filter) is used only on the menu bar and the Dock in the first era. Not on windows. Off in every later era.
- Wallpapers are static CSS gradients and one inline SVG. No images, audio or font files.
- Era change flips one attribute on the desktop root.
- Menu clock re-renders once a minute. The flood clone covers the whole desktop: at most 2,500 text nodes, checked by a test.
- One banner in the DOM at a time.

## 17. Demo video (under 3 minutes, 5 shots plus a close)

No copyrighted audio. Hold shots 1 and 4 for 3 seconds. Check every frame for anything that looks like another company's OS before posting.

| Shot | Time | What is on screen |
|---|---|---|
| 1 | 0:00 to 0:20 | The bare desktop. Mail badge. The offer email. Move to "Open the staff portal". Hold on the whole desktop first |
| 2 | 0:20 to 0:45 | Browser: confirm address, bus, cat, coat. Sign in, press "Keep it quiet" |
| 3 | 0:45 to 1:15 | Desk and Chat open. Banner from R. Press the file, 0.9 s download, Notes opens. Hover shows a comment. In a letter, the spotlight shows a hidden line |
| 4 | 1:15 to 1:50 | On air: ON AIR lights in the menu bar, inbox scrolls, the mic meter goes red, text breaks. The desktop falls to 1998 with the 650 ms break. Hold |
| 5 | 1:50 to 2:25 | 1986, then 1974. The menu clock reads 04:45 while the shift clock reads 03:10. A banner: a note in the Trash. Open it |
| 6 | 2:25 to 2:50 | The 4B letter, Vic reads it, the Browser opens the Team page, ND-07 changes to Missing |

## 18. Scope

Must: the desktop shell (menu bar, Dock, windows, banners), the six apps, the offer email in Mail, Browser pages, Files with Downloads and Trash, R.'s file flow, the five predecessor notes with triggers, era decay on the whole desktop, the two clocks, `?press=1` and `?act=N&exposure=N`, three endings, contamination, flood, echo, sound card.
Cut first if late: the ND-07 note, Directory banners, Dock text row and gaps (keep colour tokens only), Close "Not now.", the two-clock offset at exposure 2 (keep 04:45 at 3 and 4), the Notes empty-state list, back button in the Browser.
