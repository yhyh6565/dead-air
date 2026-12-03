# Design: predecessor-notes

## Data (`src/data/notes.ts`)
```
Note {
  id: NoteId                // 'nd01'..'nd07'
  author: { code, name }    // { code: 'ND-01', name: 'M.' }
  forCode: string           // 'ND-02'; nd07: 'the next desk'
  place: 'mail' | 'chat' | 'downloads' | 'trash'
  file: string              // 'handoff-ND-02.txt'
  subject?: string          // mail only
  changed: '04:44' | '04:45'
  triggers: NoteTrigger[]   // signin | clock(min) | count(signal, atLeast) | exposure(atLeast) | deskCode(atLeast)
  banner: Banner | null
  lines: { id, text, hidden? }[]
}
```
`NOTES` is in arrival order with nd06 first. `NOTE_BY_ID` indexes it. R.'s page text is in `src/data/handoff.ts`, not `lines`.

## Rule (`src/state/notes.ts`)
`NoteSignals { phase, clock, exposure, deskCode, deadAir, loud, echo, flood, wrongAired, scrollUp }`. `triggerMet` is a switch on the trigger kind (`signin` is never met). `notesDue` filters `NOTES` by phase, unlocked and triggers.

## Signals (`src/state/desktopBridge.ts`, `signalsOf`)
`deadAir = log.deadAirCount`, `loud = log.noiseEvents`, `echo = echoes`, `flood = floodCount`, `wrongAired = contam.length`, `scrollUp = scrollUps`. `scrollUps` is a store counter that Inbox bumps with `noteScrollBack()`.

## Delivery (`src/state/desktop.ts`)
`deliverNote(id, { silent })` writes `notes[id] = { at: clock, place, seen: false }` once and pushes the note's banner unless silent. `pushBanner` drops it from Act 3. Chat file cards join the feed when their note exists (`Chat.tsx`), so `chatFeed` keeps file lines out. Mail lists nd01 once it exists. Files lists by place.

## Where each note shows
Chat: nd06 (R. room), nd05 (K. room) as attachment bubbles; their banners carry `room` so a press opens that room. Mail: nd01. Downloads: nd02, nd03, nd07 (and nd06 once opened). Trash: nd04 (and nd06 after deletion).

## Tests
`tests/state/notes.property.test.ts` (N1 monotone, N2 fallback by 03:40, N3 desk phase only, N4 no repeats, N5 quiet start, N6 nd07 by desk code, N7 events beat the clock, N8 order), `tests/state/desktopBridge.test.ts`, `tests/state/desktop.test.ts`, `tests/content/content.test.ts` (note lint, chain of authors and recipients, Team logs end `04:45 File changed.`, the Canal Row letter).
