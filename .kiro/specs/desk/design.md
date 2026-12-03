# Design: desk

## Components (`src/desk/`)
- `Desk`: the window content. A header with the studio name and desk code (`desk-code`), the ON AIR light (`.desk-onair`, `data-lit`), the listener count (`listeners`, `aria-label` "Listening N"), the mic meter (`vu`, 12 segments read from `--noise` and `html[data-vu]`), `ClockWheel`, the shift clock (`data-testid="shift-clock"`), and a grid of `Inbox` and the centre column (`Slot`, `LetterView`). It calls `startTicker()`; it does not own a loop. In Act 4 the inbox and slot are not shown. The window title ("Studio B · Letter desk · ND-07") comes from `deskWindowTitle(code)` in `src/shell/labels.ts`, used by `WindowFrame`.
- `ClockWheel`: inline SVG dial for 01:00-05:00 (240 min = full circle): elapsed arc, hour ticks, hand, red mark at minute 225 (`data-mark="04:45"`). `aria-hidden`.
- `Inbox`: list of log rows (time, read length, sender, `desk-chip`, first line). On air, a transform on the list moves by `--inbox-offset` (CSS var), not React state. Handled rows are removed after they pass the edge. Wheel-up and Up, Page Up, Home past the edge are ignored and call `useGame.noteScrollBack()`. Under the feed, a fixed `desk-log` list (from `log.ts` `logEntries`) shows Next, Aired and Held rows as plain text; it sits outside the drifting list so the drift maths and focus order do not change.
- `log.ts`: `mmss`, `readLength` (3 s + 4 s per line), `backTimer`, `logEntries`.
- `LetterView`: header (sender, sent time, sent from), body lines; the hidden line uses `RevealLine`. Approve / Reject buttons.
- `Slot`: one slot, bar (`--bar` 0..1), back-timer (`slot-count`, written from the store subscription when the second changes; `data-hot` for 5 s or less, red plate on tokens), shake on a refused Approve.
- `Chat` (`src/desk/Chat.tsx`): room list and one open room. `roomOf(key)` in `chatFeed.ts` sorts every line into a room; `useRoomCounts` (`src/desk/chat/`) gives lines per room. The open room and the read count per room live in `useDesktop` (`chatRoom`, `chatRead`) so the Dock can total them. File cards for delivered notes sit in the R. and K. rooms; the Act 3 name question and its reply box sit in the Vic room.
- `HandoffDoc`: rules and comments for R.'s page; rendered by `NotesApp`. Comments use a focusable rule (not `RevealLine`, which clips one nowrap line).
- `SoundPrompt`: the sound sheet (see `desktop-shell`).
- `labels.ts`: interface words. `desk.css`: styles for the `desk-*` classes with tokens. `era.css`: era rules for the `desk-*` classes.

## Data (`src/data/`)
```
Letter {
  id: string            // A2-weather
  act: 1|2|3|4
  kind: 'real' | 'wrong' | 'ladder' | 'duplicate' | 'final'
  sender: string; sentAt: 'HH:MM'; sentFrom: string
  lines: { id: string; text: string; hidden?: string }[]
  rules: ('R2'|'R3'|'R4'|'R8')[]   // why it is wrong; empty for real
  ladder?: 0..4
}
```
- `letters.ts`: fixed schedule per act (arrival order, arrival time). `ladder.ts`: L0-L5 lines inserted by exposure (R18). `chat.ts`: `{ id, from, at | on, text, file?, time?, deactivated?, asksName? }`. `handoff.ts`, `staff.ts`, `notes.ts`: plain data.
- Templates use `{name}`, `{cat}`, `{desk}` slots, filled from persona (`fill.ts`).

## Noise input
`useNoise()` (in `Desktop`) samples pointer speed, click rate, scroll speed and key rate each frame, writes `--noise` (0..1, steps of 0.1) and calls `isLoud` once per 250 ms. No React state per event.

## Content lint (`tests/content/content.test.ts`, run by `npm test` and the content-lint hook)
- At most one hidden line per letter and per note.
- Real letters: no "station", "desk", "staff", "night desk"; no `sentFrom` containing "Hale".
- Ladder letters contain "station" or "desk".
- 03:00-03:33 ratio (R14), one duplicate (R15), no three wrong in a row (R16), fair supply of real letters.
- `{name}` only in L5, the final letter, contamination bursts, chat and portal text.
- No banned in-world words (player, level, game, retry, click, save, exposure, quota, segment, act) and no `!`.
- Predecessor notes follow `predecessor-notes` R5 to R9.

- `OnAirCaption` (`src/desk/OnAirCaption.tsx`): under `Slot`. Watches `aired` grow in Acts 2 and 3, then steps a 40 ms timer; `captionAt(lines, t, typed)` gives the visible text. Lines are `hidden ?? text`, filled with the persona. `useReducedMotion` turns typing off. A screen-reader line announces each finished line once.
- Wrong-letter chat reaction: `ChatLine.delayMin` (chat.ts) plus `wrongAiredAt` (store, set when a wrong letter first airs, reset by retry) delay the `firstWrongAired` line by 10 shift minutes. `Slot` sets `data-act`; desk.css drops the pulse in Act 3.
