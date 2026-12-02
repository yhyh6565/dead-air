# HANDOFF -- Dead Air

Last session: 2026-12-01
Deadline: 2026-12-04 14:00 PT = 2026-12-05 07:00 KST. Target submit: 2026-12-04 20:00 KST.

## Where things are
- Live: https://yhyh6565.github.io/dead-air/ (judge path `?press=1`; test jumps `?act=N&exposure=N`)
- Repo: https://github.com/yhyh6565/dead-air (public, MIT, `.kiro/` committed). `main` is the default branch; every push to `main` deploys; every PR runs CI (Node 24).
- Last merged: PR #12 (v6 horror). `npm test` 201/201, `tsc --noEmit` clean, build ok.
- Design source of truth: `docs/game-design.md`, plus `docs/design-v6-horror.md` for the three v6 mechanics. Plan: `docs/plan.md`. Build notes for the write-up: `docs/kiro-notes.md`. Reviews: `docs/reviews/`.

## Done
- Days 1-4 of `docs/plan.md` (T01-T26), review 1 and review 2 fixes.
- Station wordmark + serif headings (PR #10), then feature freeze.
- Expert reviews (game 6.0/10, UI/UX 7.3/10) and all 8 of their fixes (PR #11): red lens reveal, loud-desk shake/dim/flicker, red Approve, pulsing slot bar, sound card at sign-in + 4 stings, desk wordmark and type tweaks, scoped Act 4 vignette + NightWindow SVG, 6 letters decided only by the hidden line.
- v6 horror (PR #12, freeze lifted for exactly these three): colleague contamination and deactivation (Dana, then Theo), hidden-line screen flood on Approve (input lock, clock paused, max 3), broadcast delay (clicks/keys in a red VU replay 7 s later, max 3).
- PR #12 review (`docs/reviews/pr12-review.md`): blocker B1 and should-fix 1-2 fixed in PR #12; should-fix 4 (burst lines that explained the horror) fixed in the docs/v6-handoff PR.

## Not done (in order)
1. **Check by ear (user):** sound toggle in the desk top bar. Listen to the stings (dead air, wrong letter aired, 4B letter, loud spell), the M3 echo and the Act 4 voice. Tune `STING_*` in `src/data/timings.ts` if needed.
2. **Demo video script** (< 3 min, no copyrighted audio) from the shot list in `docs/kiro-notes.md`; the user records it.
3. **Devpost write-up** from `docs/kiro-notes.md`: specs vs vibe coding, steering, hooks, MCP, property tests, custom agents, powers (little use), IDE vs CLI.
4. **Final check** of the live URL and `?press=1` in a private window, then the user submits.
5. Optional, cut first: first-flood hint line (review S3), waveform display, Vic DMs, ND-07 retry comment, `docs/design-v6-horror.md` function signatures (review nit).

Only bug fixes from here. Nothing else is unfrozen.

## Decisions to keep (do not reopen)
- Senders write the letters; Vic only reads. Fourth wall closed (copy.md). Burst lines state wrong facts, never who did it or why.
- Failure is real (Missing); retry = next desk code, same act.
- Persona from HR portal; name default "Jamie", cat "Miso".
- R8 "Don't approve it." R9 "Sign out before 04:45." Tagline "On air since 1974."
- Listener count kept. Acts 2/3 = 230 s / 190 s (balance sim). Duplicate letter at 03:50.
- Vic asks the name in chat (rule 6 reveal). Contamination hits Dana and Theo only, never Vic.
- Sound: one-time card at sign-in, not plain off-by-default.
- First screen is the offer email (2026-12-02, `src/data/offer.ts`): it says who you are tonight and sends you to the staff portal. The station site stays one link away.
- Hidden lines have no cue; a small spotlight at the cursor shows them (2026-12-02).
- R.'s handoff notes come as a chat file from "R. (deactivated)" (2026-12-02). Download once, opens in Notes; each reopen loses a rule (R7, then R4); deleted after the third close. No Handoff tab.
- Era decay (2026-12-01): each exposure moves the desk one era back (2026 -> 1998 -> 1986 -> 1974) and it stays. Exposure is now visible through the desk's look, on purpose. `docs/game-design.md` "Pressure 2".

## Known limits
- Balance sim's careful player never gets exposure (it knows each letter's kind); a rule-following browser bot reached Home (exposure 2-4). Tension comes from reading time.
- Wheel and key noise thresholds were chosen by an agent, not by design.
- v6 flood/echo were checked in jsdom only; no real-browser run of the lock yet.
- No real screen reader or real 60 Hz laptop test yet.

## How to resume
- `cd /Users/yeonhee/.kiro/crew/workspace/dead-air && git checkout main && git pull` then `npm ci && npm test`.
- Agents: `.kiro/agents/` (state-engineer, ui-builder, effects-audio, copywriter, qa-player, game-director). Write the shared contract first, give each agent exclusive files; for parallel writers use separate git worktrees.
- Push only feature branches; open a PR; merge after CI.
