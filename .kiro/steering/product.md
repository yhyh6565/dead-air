# Product: Dead Air

A browser game for Kiroween 2026 (Devpost, Costume Contest). English UI. About 10 minutes. Runs only in the browser.
Full design: `docs/game-design.md` (v5). This file is the short version. If they differ, game-design.md wins.

## Concept
Your first night as the letter screener for a late-night radio show. You decide which listener letters go on air.
Some senders are not people. The host, Vic, is not a person either, and he likes the wrong letters best.
As the night goes on, the letters start describing you: your coat, your bus, your cat, your door.

Genre: Napolitan / rule-based horror. The horror is text, found through interaction. No jump scares, no gore.

## The player
- Persona: Jamie Park (name editable), desk code ND-07, 212 Hale Street Apt 4B, last Line 2 bus, grey cat (name editable, default Miso), yellow raincoat, spare key under the mat, no emergency contact.
- The player learns the persona in Act 0 (HR portal). Later letters reuse those details. Nothing says "this is you".

## Goal
Get through the shift and sign out before 04:45 without being found.

## Core loop
Read a letter (move the cursor over the lines; where the light falls, a line may say something else) -> check it against R.'s handoff rules -> Approve (to the Next-on-air slot) or Reject -> next.

## Pressures
1. Next-on-air slot: a draining bar. Empty slot at the end = dead air, and Vic reads the top inbox letter himself.
2. Exposure (0-5, hidden): wrong letter on air, dead air, a loud desk (VU red), answering a name question. Shown only by letters getting closer to home. At 5: a letter from your own address is read on air -> Missing.

## Arc
Act 0 Hire (offer email, public site, HR portal, sign-in) -> Act 1 Handoff (off air, own pace) -> Act 2 On air (auto-scroll, slot, VU) -> Act 3 Close (03:00-03:33 window, duplicate, chat pressure) -> Act 4 Sign-off (the letter from 4B, the final choice).

## Endings
Missing (exposure 5, approved the 4B letter, or 04:45) / Home (exposure 2-4) / Dead Air (exposure 0-1).

## Decisions (user)
- Failure is real: Missing ends the shift. Retry: ND-08 signs in at the start of the same act.
- The typed name is used in the world. It stays in the browser. Nothing is sent.
- All former staff are Missing. Their logs are routine work logs, never explanations.
- Senders write the letters. Vic only reads them.
- The fourth wall stays closed (see copy.md).
- Judge path: `?press=1` skips Act 0.

## Player experience
- Calm, believable product first. Wrongness is found, never announced.
- Effects are rare so they hit hard.
- Sound starts off. At sign-in a card offers "Turn sound on" or "Keep it quiet" (asked once). A toggle stays in the top bar.
- Desktop first; mobile shows a "best on desktop" note and must not break.
