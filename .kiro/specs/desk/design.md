# Design: desk

## Components (`src/desk/`)
- `Desk`: grid layout; reads store; mounts the rAF loop once.
- `TopBar`: clock text, `OnAirLight`, `Vu` (canvas, reads CSS var `--noise`), listener count.
- `Inbox`: list of letter rows. On air, a transform on the list moves by `--inbox-offset` (CSS var), not React state. Handled rows are removed after they pass the edge. Wheel-up past the edge is ignored and counted.
- `LetterView`: header (sender, sent time, sent from), body lines; the hidden line uses `RevealLine`. Approve / Reject buttons.
- `Slot`: one slot, bar (`--bar` 0..1), shake on refused approve.
- `Chat`: message list from data, one input for the Act 3 name question.
- `HandoffDoc`: rules and comments; comments use `RevealLine` (hover or focus).
- `StaffTab`: table from `staff.ts`.

## Data (`src/data/`)
```
Letter {
  id: string            // A2-weather
  act: 1|2|3|4
  kind: 'real' | 'wrong' | 'ladder' | 'staff' | 'duplicate' | 'final'
  sender: string; sentAt: 'HH:MM'; sentFrom: string
  lines: { id: string; text: string; hidden?: string }[]
  rules: ('R2'|'R3'|'R4'|'R8')[]   // why it is wrong; empty for real
  ladder?: 0..4
}
```
- `letters.ts`: fixed schedule per act (arrival order, arrival time).
- `ladder.ts`: L0-L5 lines; inserted by exposure (R18).
- `chat.ts`: `{ id, at: clock | event, from, text }`.
- `handoff.ts`, `staff.ts`: plain data.
- Templates use `{name}`, `{cat}` slots, filled from persona.

## Noise input
One `useNoise()` hook samples pointer speed, click rate, scroll speed and key rate each frame, writes `--noise` (0..1) and calls `isLoud` once per 250 ms. No React state per event.

## Content lint (extends `scripts/lint-content.mjs`)
- Every id used in components exists in data.
- At most one hidden line per letter.
- Real letters: no "station", "desk", "staff", "night desk"; no `sentFrom` containing "Hale".
- Ladder letters contain "station" or "desk".
- 03:00-03:33 ratio (R14), one duplicate (R15), no three wrong in a row (R16).
- `{name}` only in L5, the final letter, chat and HR text.
- No banned in-world words (player, level, game, retry, click, save, exposure, quota, segment, act).
