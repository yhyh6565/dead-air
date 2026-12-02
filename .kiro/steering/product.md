# Product: Dead Air

A browser game for Kiroween 2026 (Devpost, Costume Contest). English UI. About 12 minutes. Runs only in the browser.
Full design: `docs/game-design.md` (v7). This file is the short version. If they differ, game-design.md wins.

## Concept
Your first night as the letter screener for a late-night radio show. You sit at the station's own computer, a fictional desktop called Night Signal Workstation that is already switched on. You decide which listener letters go on air.
Some senders are not people. The host, Vic, is not a person either, and he likes the wrong letters best.
As the night goes on, the letters start describing you: your coat, your bus, your cat, your door. The computer starts to look older than it is.

Genre: Napolitan / rule-based horror. The horror is text, found through interaction. No jump scares, no gore.

## The player
- Persona: Jamie Park (name editable), desk code ND-07, 212 Hale Street Apt 4B, last Line 2 bus, grey cat (name editable, default Miso), yellow raincoat, spare key under the mat, no emergency contact.
- The player learns the persona in Act 0 (staff portal in the Browser). Later letters reuse those details. Nothing says "this is you".

## Goal
Get through the shift and sign out before 04:45 without being found.

## The desktop
One screen for the whole game: a menu bar (ON AIR light, desk-mic meter, listener count, sound toggle, desk code, clock), a Dock, and six windows that sit in fixed places and come forward when pressed.

| App | Used for |
|---|---|
| Mail | The offer email (first screen). One later mail from M. |
| Browser | Station site, staff portal (persona), Team roster, desk sign-in, and the ending pages |
| Desk | Inbox, letter, Next-on-air slot, shift clock |
| Chat | #night-desk: Dana, Theo, Vic, and files from deactivated users |
| Notes | Reads one text file: R.'s handoff notes or a predecessor note |
| Files | Downloads and Trash |

Notifications appear top right. The menu clock can disagree with the shift clock.

## Core loop
Read a letter (move the cursor over the lines; where the light falls, a line may say something else) -> check it against R.'s notes -> Approve (to the Next-on-air slot) or Reject -> next.

## Pressures
1. Next-on-air slot: a draining bar. Empty slot at the end = dead air, and Vic reads the top inbox letter himself.
2. Exposure (0-5, hidden): wrong letter on air, dead air, a loud desk (mic red), answering a name question. Shown by letters getting closer to home and by the whole desktop falling back an era (2026, 1998, 1986, 1974). At 5: a letter from your own address is read on air -> Missing.

## Predecessor notes
Every former night-desk worker (ND-01 to ND-06) left a note for the next desk. R.'s (ND-06) is the handoff notes. The others arrive as the shift goes on: M. in Mail, K. in Chat, J. and S. in Downloads, D. in Trash. After a Missing ending ND-07 leaves one for the next desk. The roster of former staff (all Missing) is the Team page in the Browser. There is no Staff tab.

## Arc
Act 0 Hire (offer email, station site, staff portal, sign-in) -> Act 1 Handoff (off air, own pace) -> Act 2 On air (auto-scroll, slot, mic) -> Act 3 Close (03:00-03:33 window, duplicate, chat pressure) -> Act 4 Sign-off (the letter from 4B, the final choice).

## Endings
Missing (exposure 5, approved the 4B letter, or 04:45) / Home (exposure 2-4) / Dead Air (exposure 0-1). The Browser opens on the ending page after the windows close.

## Decisions (user)
- Failure is real: Missing ends the shift. Retry: the next desk code signs in at the start of the same act, on the same desktop.
- The typed name is used in the world. It stays in the browser. Nothing is sent.
- All former staff are Missing. Their logs are routine work logs, never explanations. They speak only in their notes.
- Senders write the letters. Vic only reads them.
- The fourth wall stays closed (see copy.md).
- Own name, own icons, system fonts. Nothing from another company's operating system.
- Judge path: `?press=1` skips Act 0 and lands on Desk and Chat.

## Player experience
- Calm, believable product first. Wrongness is found, never announced.
- Effects are rare so they hit hard.
- Sound starts off. A sheet at the first desk sign-in offers "Turn sound on" or "Keep it quiet" (asked once). A toggle stays in the menu bar.
- Desktop first; below 1100 px wide only the Desk window shows, with a "best on a desktop" note.
