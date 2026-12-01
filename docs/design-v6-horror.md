# Dead Air v6: three horror mechanics

User lifted the feature freeze on 2026-12-01 for these three only. Nothing else changes.
No new exposure source. Exposure rules (R4, R5, R11-R13) stay as they are.

## At a glance

| | M1 Contamination | M2 Flood | M3 Broadcast delay |
|---|---|---|---|
| Trigger | A wrong letter airs from the slot (not dead air) | Approve (accepted) on a letter whose hidden line was never revealed | VU goes red (existing loud spell) |
| Player sees | Dana, then Theo, post a garbled burst, then go grey ("(deactivated)") | Whole desk text turns into the hidden line, cycled, then restores | 7 s later the VU and ON AIR pulse the same pattern; Theo posts one line |
| Timing | 3 s delay, 6 s burst, 1.5 s later deactivated | Fill 2.5 s (first) / 1.5 s (later), hold 1 s | Replay exactly 7 s after each recorded click/key |
| Limits | Two humans only. Vic never. | 3 per shift. No extra exposure. | 3 per shift. 12 events, 4 s of record per spell. No extra exposure. |
| Reduced motion | Same text; no animation (chat already has none) | One swap, hold 2 s, one swap back | VU/ON AIR change without animation; no flicker |
| Data | `src/data/contamination.ts` | `src/data/timings.ts` (FLOOD_*) | `src/data/timings.ts` (ECHO_*), `contamination.ts` (Theo lines) |

## M1 Colleague contamination and deactivation

Order: Dana, then Theo. If a burst is already running, the next wrong letter takes the next human. After both are gone, chat has only Vic (and R., greyed).

| Step | Rule |
|---|---|
| Detect | `rules.wrongFromSlot(prev, next, wrong)`: a new id in `aired`, in the wrong set, `deadAirCount` unchanged, phase still `desk`. |
| Pick | `rules.nextContaminated(taken)`: first of `['Dana','Theo']` not in `taken`, else `null`. |
| Burst | 4-6 hand-written lines per person. Last line is their normal line, intact. `rules.burstShown(elapsedMs, n)` says how many show. |
| Deactivate | At the end of the burst plus 1.5 s: `gone[who] = ids of lines shown so far`. Name greys with "(deactivated)". All their lines grey. One earlier line is replaced by a line they never wrote. Their later scripted lines are skipped. |
| Staff tab | Dana and Theo get rows, status Missing, once gone. Routine logs. |
| Clock | Burst time advances in `tick`, so it pauses with the flood lock. |
| Retry | `gone` and bursts return to the act-start copy. |

Voice (see `docs/research/contaminated-voice.md`): normal line, run-together text, normal line again. Stretched letters, no keyboard mash. Curses blame the desk ("you put it on air"). No exclamation marks. No banned words.

Fair-play choice: the name question (R6) is Vic's line, and no rule depends on a Dana or Theo line, so deactivation never removes information. `C4-dana` ("Need one more!") is skipped if Dana is gone; Vic's "This one's for you" and R.'s line remain.

Replaced lines: Dana `C1-dana-slot` becomes "Come home when you're done." Theo `C1-theo-signal` becomes "{cat} is waiting by the door."

## M2 Hidden-line screen flood

| Step | Rule |
|---|---|
| Revealed | `RevealLine` onReveal writes `revealed[lineId]` in the store (a plain record; nothing renders from it). |
| Decide | `rules.floodText(letter, revealed, count, persona)`: the hidden line text if the letter has one, it is not revealed, `count < 3`, and the letter is not the 4B letter. Otherwise `null`. |
| Capture | Before Approve runs, clone the desk DOM (`cloneNode(true)`). The real DOM is never touched, so React cannot lose sync. Inner scroll positions are copied. |
| Show | If Approve was accepted: the clone goes in a fixed overlay. Its text nodes (TreeWalker, document order, skipping `.sr-only` and hidden reveal text) are replaced non-space character by non-space character from the hidden line with spaces removed, repeated. |
| Lock | Overlay takes pointer input. A capture-phase keydown handler stops keys. Store `locked` stops `tick` (shift clock and slot bar stand still). |
| Release | After fill + hold the overlay is removed. A timer guard releases at fill + hold + 1 s even if animation frames stop. |
| Screen reader | One polite live line with the hidden text; the overlay is `aria-hidden` and `inert`. |
| Fill speed | Progress comes from `performance.now()`, written to text nodes only when a node changes. No React state per character. |

Reduced motion: every character is swapped in one step, held 2 s, removed.
If Approve was refused (slot full), nothing floods.

## M3 Broadcast delay (desk mic)

| Step | Rule |
|---|---|
| Record | In `useNoise`, when a loud spell starts, keep clicks and keys (seeded with the last second). Stop when red ends, after 12 events or 4 s. |
| Plan | `rules.echoPlan(times, startedAt)`: offsets relative to spell start, capped. Replay time is offset + 7 s. |
| Replay (sound off) | Each event pulses `html[data-echo]` for 160 ms: VU segments full, ON AIR lit. Same spike pattern, 7 s late. |
| Replay (sound on) | `deadair:echo` event; the audio bridge calls `engine.echo()`: a short noise click through bandpass + soft waveshaper, gain capped by `ECHO_CLICK`. |
| Theo | First replayed event of a spell: `store.echo()` adds one Theo line (3 hand-written, in order) unless Theo is gone. Max 3 spells per shift. |
| Cleanup | Leaving Acts 2-3 clears every pending replay timer. |

## State changes (store)

`gone: Partial<Record<Colleague,string[]>>`, `contam: {who, elapsed}[]`, `revealed: Record<string,true>`, `floodCount`, `locked`, `echoes`. New shift resets all. Retry restores `gone` and `contam` from the act-start copy; `floodCount` and `echoes` stay (they belong to the shift).

## Tests

| Where | What |
|---|---|
| `tests/state/v6rules.property.test.ts` | fast-check: contaminated order and never repeats; burst count monotonic and ends at n; flood decision (never above 3, never for revealed lines, never for the 4B letter); cycle text keeps the hidden characters in order; echo plan never exceeds caps, offsets ascending. |
| `tests/state/v6store.test.ts` | Wrong from slot contaminates Dana then Theo; dead air does not; deactivation after burst; tick paused while locked; retry restores. |
| `tests/effects/flood.test.tsx` | Overlay replaces every non-space character; real DOM unchanged; restore removes overlay; timer guard releases lock; reduced motion swaps at once. |
| `tests/desk/contamination.test.tsx` | Chat shows burst, last line intact, then deactivated styling, replaced line, skipped lines; Staff tab lists Missing. |
| `tests/effects/echo.test.tsx` | Red spell clicks replay after 7 s via `deadair:echo`; Theo line once; timers cleared on leave. |
| `tests/content/content.test.ts` | `contamination.ts` passes the banned-word and no-`!` checks. |
