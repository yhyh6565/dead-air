# HANDOFF -- Dead Air

Last session: 2026-12-02
Deadline: 2026-12-04 14:00 PT = 2026-12-05 07:00 KST. Target submit: 2026-12-04 20:00 KST.

## Where things are
- Live: https://yhyh6565.github.io/dead-air/ (judge path `?press=1`; test jumps `?act=N&exposure=N`). The live build is the pre-desktop game until v7 is merged.
- Repo: https://github.com/yhyh6565/dead-air (public, MIT, `.kiro/` committed). `main` is the default branch; every push to `main` deploys; every PR runs CI (Node 24). `npm test` 207 pass on main.
- v7 design (PR #20): agent briefs in `docs/v7-briefs/`; `docs/game-design.md` (the game), `docs/design-v7-desktop.md` (technical design, questions for the user, work split, `.kiro` files to rewrite), `docs/plan.md` (tasks T00 to S04). Build notes for the write-up: `docs/kiro-notes.md`. Mechanic details: `docs/design-v6-horror.md` (contamination, flood, echo). Reviews: `docs/reviews/`.
- v7 in one line: the whole game runs on one fictional station workstation (menu bar, Dock, six app windows, banners), era decay ages the whole desktop, and the six former night-desk workers each left a note that arrives as the shift goes on.

## Done
- Days 1-4 of `docs/plan.md` (T01-T26), review 1 and review 2 fixes.
- Station wordmark + serif headings (PR #10), then feature freeze.
- Expert reviews (game 6.0/10, UI/UX 7.3/10) and all 8 of their fixes (PR #11): red lens reveal, loud-desk shake/dim/flicker, red Approve, pulsing slot bar, sound card at sign-in + 4 stings, desk wordmark and type tweaks, scoped Act 4 vignette + NightWindow SVG, 6 letters decided only by the hidden line.
- v6 horror (PR #12, freeze lifted for exactly these three): colleague contamination and deactivation (Dana, then Theo), hidden-line screen flood on Approve (input lock, clock paused, max 3), broadcast delay (clicks/keys in a red VU replay 7 s later, max 3).
- PR #12 review (`docs/reviews/pr12-review.md`): blocker B1 and should-fix 1-2 fixed in PR #12; should-fix 4 (burst lines that explained the horror) fixed in the docs/v6-handoff PR.

## Not done (in order)
1. **Contract commit (T00)** on `main` by 12/2 20:00 KST: shared types, layout, `useDesktop` with tests, `format.ts`, `ticker.ts`, `notesDue`, stubs, and the three briefs in `docs/v7-briefs/`.
2. **Three agents build** in worktrees `feat/v7-A` (shell), `feat/v7-B` (apps), `feat/v7-C` (state, content, bridge). Merge order C, A, B. Mid-check 12/3 00:00: Desk and Chat run inside window frames. If not, submit the live v6 build. Freeze 12/3 18:00.
3. **Integrate and check** (I01 to I03): `npm test`, `tsc --noEmit`, build, qa-player runs, 60 fps check.
4. **Rewrite `.kiro/steering/*` and `.kiro/specs/*`** after the freeze (list in `docs/design-v7-desktop.md` section 13).
5. **Check by ear (user):** sound toggle in the menu bar; stings, the echo and the Act 4 voice. Tune `STING_*` in `src/data/timings.ts` if needed.
6. **Demo video** under 3 minutes from `docs/game-design.md` section 17; the user records it.
7. **Devpost text** from `docs/kiro-notes.md`. Do not call the predecessor notes a tutorial.
8. **Final check** of the live URL and `?press=1` in a private window (Desk and Chat open, nothing else), then the user submits by 20:00 KST on 12/4.

Plan and sizes: `docs/plan.md` (about 31 agent-hours, critical path 14.5 h). Nothing is cut in advance.

## Decisions to keep (do not reopen)
- One fictional desktop runs the whole game. Own name "Night Signal Workstation" (menu title "Night Signal"; no "OS" in the name), own icons (CSS and SVG), system fonts, no Apple assets or the name macOS, no red, yellow and green window buttons.
- Apps are windows, one each: Mail, Browser (with address bar), Desk, Chat, Notes, Files (Downloads and Trash). Fixed layouts, no dragging.
- All six desktop items stay: menu bar (ON AIR, mic meter, listener count, clock), Dock with badges, window frames, era decay of the whole desktop (2026, 1998, 1986, 1974; never forward in a shift; 650 ms break; none under reduced motion), notifications, and a menu clock that disagrees with the shift clock.
- R.'s handoff notes: chat file from "R. (deactivated)" at 04:44; 0.9 s download; each reopen loses one rule (R7, then R4); after the third close "This message was deleted." and the file sits in the Trash, empty and not recoverable. R8 and R9 are never lost. Only closing the Notes window counts as a close; other files are refused while R.'s page is on screen.
- No Staff tab. The roster (ND-01 to ND-06, all Missing, logs of actions and times only) is the Team page in the Browser. Each former worker left a note for the next desk; notes arrive by trigger in Chat, Mail, Downloads and Trash (banner in Acts 1 and 2, badge only from 03:00). ND-07 leaves a note for the next desk that gives no rule and no answer. Files and Trash stay in the Dock in every era. No former worker writes an inbox letter.
- Senders write the letters; Vic only reads. Fourth wall closed (`.kiro/steering/copy.md`): in-world text never says player, level, game, retry, click, save, exposure, quota, segment, act. No exclamation marks. Never explain the horror.
- Failure is real (Missing); retry = next desk code, same act, same desktop. Persona Jamie, 212 Hale St Apt 4B, cat Miso. R8 "If a letter comes from your address, it isn't from you. Don't approve it." R9 "Sign out before 04:45." Tagline "On air since 1974."
- Acts 2 and 3 are 230 s and 190 s. Duplicate letter at 03:50. Vic asks the name in chat. Contamination hits Dana and Theo only, never Vic.
- Hidden lines have no cue; a small spotlight at the cursor shows them. Sound: one-time card at sign-in.
- First screen is the offer email, now in the Mail app. `?press=1` opens a ready desk with Desk and Chat only.
- Build everything; no pre-cuts. No pause while reading notes. The menu clock stops at 04:45 from exposure 3 and M.'s note (exposure 2) says which clock to trust. Fallback: submit the live v6 build if the 12/3 00:00 check fails.

## Known limits
- Balance sim's careful player never gets exposure (it knows each letter's kind); a rule-following browser bot reached Home (exposure 2-4). Tension comes from reading time.
- Wheel and key noise thresholds were chosen by an agent, not by design.
- v6 flood/echo were checked in jsdom only; no real-browser run of the lock yet.
- No real screen reader or real 60 Hz laptop test yet.

## How to resume
- `cd /Users/yeonhee/.kiro/crew/workspace/dead-air && git checkout main && git pull` then `npm ci && npm test`.
- Agents: `.kiro/agents/` (state-engineer, ui-builder, effects-audio, copywriter, qa-player, game-director). Write the shared contract first, give each agent exclusive files; for parallel writers use separate git worktrees.
- Push only feature branches; open a PR; merge after CI.
