# PR #12 review (v6 horror), commit d0159f7

Verdict: **fix first**. One blocker, four should-fix. Nothing locks the player forever.

## Checks run (worktree at origin/feat/horror-v6)
- `npm ci`: ok.
- `npx vitest run` (full, 23 files): 197 passed, 0 failed. Targeted v6 files are part of this run.
- `npx tsc --noEmit`: exit 0, no errors.
- `node scripts/lint-content.mjs`: it only ran `tests/content/content.test.ts` here, 17 passed (the script is not a standalone linter in this tree).
- `npm run build`: ok, js 310.25 kB (gzip 97.52 kB).
- Not done: no real-browser run. Headless Chrome crashed in this sandbox. Items marked "unverified" need a 2-minute manual check.

## Blocker
**B1. M2 lock does not block the mouse (unverified in browser).** `src/effects/flood.ts:52-55` sets `inert` on the overlay, and the comment in `src/effects/effects.css:173` says it "takes all pointer input". Per the HTML spec, inert nodes are skipped by hit-testing, so clicks fall through to the real desk behind. Only keys are swallowed (`flood.ts:63-65`). Store actions do not check `locked` (`src/state/store.ts` approve/reject/select have no guard). Result: during the 2.5 to 5.5 s "lock" the player can still click Approve/Reject on the live desk, and the flood replays behind them. Fix: drop `inert` (keep `aria-hidden`), keep `pointer-events: auto` on the overlay; add a `locked` guard in `approve`/`reject`/`rejectSlot`/`select`.

## Should-fix
1. **Clicks during the flood count as noise.** `src/effects/useNoise.ts:79-83` listens to `pointerdown` on window and the flood does not swallow it. A frustrated player clicking the overlay for 3 s can reach "loud", which costs exposure (+1, max 2 from noise) and queues an M3 echo. The lock is meant to cost nothing. Fix: ignore pointer/key input in `useNoise` while `useGame.getState().locked`.
2. **M3 pulses ignore reduced motion.** `useNoise.ts:68-72` and `effects.css:178-180` flash the whole VU and ON AIR up to 12 times in 4 s (160 ms each). `design-v6-horror.md` says "no flicker" for reduced motion. `reducedNow()` is only used for pointer moves. Fix: when reduced, set one steady pulse or skip the colour flash and keep only the Theo line.
3. **M2 triggers on a brush of the cursor.** `src/effects/RevealLine.tsx:42-43` marks "revealed" on `pointerenter`/`focus`. That is fair for reading, but a hidden line can sit in a letter the player never read (Act 2 auto-scroll, fast approve). The flood is then deterministic but feels like a punishment for speed. Acceptable by design. Add one line of hint in the handoff doc or a first-letter cue so the first flood (floodCount 0) is not a surprise. Judgment call.
4. **Contaminated text partly explains the horror.** `src/data/contamination.ts:25-27,36-37`: "iwasaperson wasiaperson whatsaperson", "itsinthewires", "thedeskdidthis". copy.md: "Never explain the horror". They say who they were and who did it. Keep the run-together laughs and "youputitonair"; cut the "iwasaperson" and "thedeskdidthis" lines to words that only state a wrong fact.

## Nits
- `src/data/chat.ts:45` `C4-dana` text "Need one more!" has an exclamation mark. Pre-existing, but the copy rule says none, and the lint does not catch it. Not part of this PR.
- `flood.ts:25-33` `cloneNode` does not copy canvas pixels or typed input values. The clone shows an empty VU/waveform and an empty chat box for the flood. Cosmetic.
- `flood.ts:80-87` text order is DOM order, not strictly top-left to bottom-right if the desk columns are not in reading order in the DOM. Check once in the browser.
- Placeholders and `aria-label` text are not flooded (only text nodes). Fine.
- `useNoise.ts:8-9` new wheel/key limits are untuned (marked as a shortcut). Fine.
- `docs/design-v6-horror.md` says `echoPlan(times, startedAt)` and `floodText(..., persona)`; the code has different signatures. Update the doc.

## Answers to the review questions
1. **Mechanics.**
   - M1: matches. `wrongFromSlot` triggers only when a wrong letter airs from the slot, not on dead air. Dana then Theo, Vic never. The last burst line is the intact normal line. Timing is 3 s delay, 6 s burst, 1.5 s grey (`rules.ts` `burstShown`/`burstGone`). Not random. The trigger is deterministic once the wrong letter airs. It can also fire when the slot drains by itself, which is as designed.
   - M2: replace-by-character in DOM order from a clone, hidden line cycled, spaces kept, then removed. Works except the lock (B1).
   - M3: replays only clicks and keys, 7 s later, via VU/ON AIR pulse and `engine.echo()`. Pointer moves and wheel are not replayed. Fine. Max 3 per shift, 12 events. Not random.
2. **Lock and time.** The guard releases at fill + hold + 1 s (`flood.ts:128-129`, 3.5 s to 5.5 s worst case), cleared on retry (`store.ts` retry sets `locked: false`). The shift clock pauses only (`tick` returns while locked) and `dt` is capped at 250 ms, so no jump after release and no time lost. Keyboard-only: Tab/Enter are swallowed for at most 5.5 s, then free. Reduced motion: instant swap, 2 s hold. All 3 endings stay reachable. The only risk to them is S1 (extra exposure from clicks).
3. **DOM and React.** Good design: the real DOM is never touched, the overlay is a clone appended to `body`, ids are stripped from the clone, and one live region is added and removed. No stale nodes seen: `end()` is idempotent and removes overlay + live region + key handlers. React re-renders during the flood go to the real DOM behind the overlay. After release the player sees the post-approve state, not the pre-approve state ("restores exactly" holds for the DOM the flood touched, not for the desk content). If the phase changes to an ending while flooding, the overlay still covers it for up to 5.5 s (no ending is blocked).
4. **Fairness.** No rule or puzzle clue depends on Dana or Theo. `C1-dana-slot` and `C1-theo-signal` are swapped for new lines, later Dana/Theo lines are skipped (`chatFeed.ts` `visibleScripted`). The name question stays Vic's (`C3-name`). Fair. Retry restores `gone` from the act-start copy and keeps floodCount/echoes (as designed).
5. **Copy.** No exclamation marks, no banned words in `contamination.ts` (lint test passes). Burst lines read as deliberate: an intact normal line, then run-together text, stretched vowels ("pleeeease", "haaaahaha"), then the normal line again. They do not read as typos. They are a little too explanatory (S4). Theo's echo lines are good ("Seven seconds late" and "It has been on the air" state a fact the player should not know).
6. **Counts.** See "Checks run".
