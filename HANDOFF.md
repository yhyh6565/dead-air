# HANDOFF -- Dead Air

Last session: 2026-11-30 (planned Days 1-4 of docs/plan.md done in one long session)
Deadline: 2026-12-04 14:00 PT = 2026-12-05 07:00 KST. Target submit: 2026-12-04 20:00 KST.

## Where things are
- Live: https://yhyh6565.github.io/dead-air/ (judge path `?press=1`; test jumps `?act=N&exposure=N`)
- Repo: https://github.com/yhyh6565/dead-air (public, MIT, `.kiro/` committed). `main` is the default branch; every push to `main` deploys; every PR runs CI (Node 24).
- Last merged: PR #5 (Day 4). `npm test` 161/161, `tsc --noEmit` clean, build ok.
- Design source of truth: `docs/game-design.md` (v5 + review fixes). Plan: `docs/plan.md`. Build notes for the write-up: `docs/kiro-notes.md`.

## Done
- Day 1 foundations (T01-T06), Day 2 playable start to finish (T07-T13, M1), Day 3 depth (T14-T20), review 1 fixes (all), Day 4 T22 balance sim in CI, T24 accessibility, T25 performance.
- Game: public site -> HR portal (persona) -> desk sign-in -> Acts 1-4 -> three endings (Missing / Home / Dead Air). Handoff rules, staff list, chat script, ladder letters closing in, desk-mic noise + VU + text break, listener count, Web Audio (off by default).

## Not done (in order)
1. **T26 review 2** on the live site (stopped by the user before it ran). Brief to reuse: final reviewer, check review-1 fixes, 60-second judge impression, 3 cheapest polish changes, demo shot list, freeze verdict.
2. **Check by ear (user):** sound balance at master 0.25, Act 4 speech voice. Toggle is in the desk top bar.
3. **Open observation:** early real letters (e.g. 01:50) can sit at the bottom of the inbox until 04:xx; drift may be too slow to hand them off. Decide: fine, or hand off letters older than N clock-minutes.
4. **Feature freeze**, then Day 5: demo video (< 3 min, 5 shots in game-design.md "Demo video"), Devpost write-up from `docs/kiro-notes.md` (cover specs vs vibe, steering, hooks, MCP, property tests, custom agents, powers, IDE vs CLI), submit.
5. Optional, cut first: waveform display (engine already exposes an analyser), Vic DMs, ND-07 retry comment.

## Decisions to keep (do not reopen)
- Senders write the letters; Vic only reads. Fourth wall closed (copy.md).
- Failure is real (Missing); retry = next desk code, same act.
- Persona from HR portal; name default "Jamie", cat "Miso".
- R8 "Don't approve it." R9 "Sign out before 04:45." Tagline "On air since 1974."
- Listener count kept. Acts 2/3 = 230 s / 190 s (balance sim). Duplicate letter at 03:50.
- Vic asks the name in chat (rule 6 reveal).

## Known limits
- Balance sim's careful player never gets exposure (it knows each letter's kind); a rule-following browser bot reached Home (exposure 2-4). Tension comes from reading time.
- Wheel (4000 px/s) and key (8/s) noise thresholds were chosen by an agent, not by design.
- No real screen reader or real 60 Hz laptop test yet.

## How to resume
- `cd /Users/yeonhee/.kiro/crew/workspace/dead-air && git checkout main && git pull` then `npm ci && npm test`.
- Agents: `.kiro/agents/` (state-engineer, ui-builder, effects-audio, copywriter, qa-player, game-director). Write the shared contract first, give each agent exclusive files; for parallel writers use separate git worktrees.
- Push only feature branches; open a PR; merge after CI.
