# Kiro notes (for the write-up)

Add one entry after each finished task. Cover: specs vs vibe coding, steering, hooks, MCP, property-based tests, custom agents, powers, IDE vs CLI.

## 2026-11-30
- Used parallel agents (puzzle designer, horror director, feasibility) to cross-check concepts. All three picked "Dead Air".
- Decisions: name used in last letter; failure is game over (restart current level).
- Wrote steering (product, tech, structure, copy) and the game-state spec.
- Added 4 hooks (test on save, content lint, reduced-motion check, notes reminder), Playwright MCP config, and 2 custom agents (copywriter, qa-player).
- Wrote the other four specs: text-effects, levels, audio, endings. Each has requirements (EARS), design, tasks.
- Design went through v3 -> v5 with two cross-check rounds (gameplay + story agents). Spec-first paid off: the reviews found blockers (Act 4 punishing rule-following, reduced-motion soft-lock) before any code.
- Rewrote steering (product, tech, structure) and all specs for v5. Split: public-site, game-state, desk, text-effects, audio, endings. Removed the old `levels` spec.

## 2026-11-30 (Day 1 build)
- T01 scaffold done by hand; T02-T05 ran as four parallel role agents, each owning one folder (ui, state, effects, data). No merge conflicts because ownership was in each brief.
- Property tests (fast-check) caught a real bug on the first run: floating-point drift left the clock at 119.99999 and Act 2 never ended. Fixed with a tolerance at act boundaries.
- Content lint moved into a Vitest file (tests/content) so it can import the TypeScript data. On its first run it caught a design-doc line (ladder L4) that broke our own rule R13 (every ladder letter must mention the desk). The doc and data were fixed together.
- Agents guessed one token name (--color-text-faint) that did not exist; caught at integration. Lesson: share the token list before parallel UI work.

### Day 1 problems: cause, how it was caught, what changed
| # | Problem | Cause | Caught by | Prevention |
|---|---|---|---|---|
| 1 | Act 2 never ended | Float steps summed to 119.99999, never reaching the 120-minute boundary | fast-check property (act advances as time passes) failed on a generated case | Tolerance at act boundaries; the property stays in the suite |
| 2 | Ladder L4 broke rule R13 | The design doc line itself lacked "station/desk" -- the bug was in the spec, not the code | Content lint (tests/content) on its first run | Lint runs in every `npm test`, so spec text and data are checked together |
| 3 | Effect used a token name that does not exist | Two agents ran in parallel; the effects agent guessed `--color-text-faint` before tokens.css existed | Manual compare of `var(--...)` names against tokens.css at integration | Briefs for parallel UI work now include the token list; a token-name check is a Day 2 candidate |
| 4 | First deploy failed | Local Node 24, GitHub runner Node 20; Vitest 5 needs Node 22.12+. Tests were green locally only | The deploy run log ("Failed to start forks worker") | `.nvmrc` = 24 for every workflow; new CI workflow tests each PR before merge |

Takeaway for the write-up: specs + property tests + content lint caught 1 and 2 before merge. 4 slipped because there was no PR check; adding CI closed that gap. "Green locally" is not evidence for "green in CI" unless the runtime matches.

## 2026-11-30 (Day 2 -> Day 3)
- M1 playtest (qa agent driving headless Chromium on the live URL) found the biggest problem so far: a careful player could not win, because the inbox ran out of real letters. Unit tests were all green -- each part worked, the content did not add up.
- Turned that finding into a content test before writing more content: "fair supply" checks that before every bar end enough real letters have arrived 6 s earlier. It was red on purpose; the copywriter's job (T18) was "make it green". Spec-as-test, not spec-as-prose.
- Arrival moved from a fixed interval to "when the clock reaches the sent time", so a letter can never show a time later than the shift clock (another M1 finding).
- Before each parallel wave, the parent writes the shared contract (store fields/actions, data shapes, lookup) and gives each agent exclusive files. Day 3 ran 4 agents with no merge conflicts; 137 tests green after integration.

## 2026-12-03 (Day 4 tuning)
- Balance by simulation, not by feel: tests/sim drives the real store with three scripted players (careful, rushed, reckless), 200 shifts each, seeded. It asserts the targets (careful Missing <= 5%, rushed 30-70%, reckless >= 95%), so a balance regression fails CI. Tuning only touched two numbers in timings.ts (Act 2 230 s, Act 3 190 s).
- Simulation vs a human-like browser bot disagreed in a useful way: the simulated careful player never got exposure (it "knows" every letter's kind), while the browser bot playing by the handoff rules reached the Home ending (exposure 2-4) -- one dead air and one wrong letter aired. The real tension lives in reading time, which the sim abstracts away.
- Parallel agents shared one working tree; one agent's commit swept in another's unstaged file. Code was right, history muddled. Lesson: per-agent git worktrees for parallel writers.
- Accessibility pass found real bugs a sighted mouse user never hits: buttons under an open panel stayed tabbable (fixed with inert), focus was lost when the Act 4 Reject button disappeared.
- Perf: the desk was already ~120 fps under 4x CPU throttle; the one real win was not rewriting an unchanged CSS variable on <html> every frame (halved style recalcs).

## Session wrap (2026-11-30)
- Days 1-4 of the plan landed in one session through 5 PRs, each gated by CI. Pattern that worked: parent writes the contract, parallel role agents own disjoint files, a playtest agent finds what unit tests cannot, the finding becomes a test (fair supply, balance sim), then content/timing is tuned until it is green.
- Open for next session: review 2, sound by ear, freeze, video, write-up (HANDOFF.md).

## Review 2 (2026-11-30)
- Verdict: ship after 3 small fixes, no blockers. Fixed: inbox newest-first; Act 4 dims at the edges and ON AIR breathes; ND-07 "On shift" turns to "Missing".
- The inbox sort first made every tick write the store, which slowed the balance sim past the 5 s test timeout on CI (PR passed, deploy failed on a slower runner). Fixed both: no write when order is unchanged, and a 30 s timeout for the sim. "Green once on CI" is not "green on every runner".
- Demo shots: see the v7 list below.

## Expert reviews and 8 fixes (2026-11-30)
- Two independent reviewer agents: game expert 6.0/10 (visual effects 5.5 the weakest), UI/UX 7.3/10. Both agreed: strong writing and rules, flat grey desk, muddy cursor reveal, Approve looked disabled.
- Fixed all 8 with three agents in three separate git worktrees (fx / ui / audio). Merged with zero conflicts -- the worktree lesson from Day 4 paid off.
- Effects: the reveal now masks out the surface text inside the lens and shows the hidden line in muted red with a little jitter; a loud desk shakes, dims at the edges and flickers ON AIR.
- Content: six wrong letters now look innocent; only the hidden line names the desk, so reading under the cursor finally decides letters. A content test enforces at least four of these.
- Sound: a one-time in-world card at sign-in ("This shift is easier with headphones.") plus four synthesized stings. Steering updated: sound is off until the player chooses.

## v6: three late mechanics (2026-12-01)
The user lifted the feature freeze for three horror mechanics. Design doc first (`docs/design-v6-horror.md`), then code. Rules stayed pure functions in `rules.ts` with fast-check properties; the screen flood works on a cloned DOM overlay so React never loses sync; the hand-written contamination lines live in `src/data/contamination.ts` and pass the same content lint as everything else.

## v7: the whole game on one desktop (2026-12-02)
The user chose to frame the whole game as one fictional workstation. The design went through an independent review (4 blockers, 12 should-fix items) before any code; the review caught that the desktop store had to be in the shared contract, that two stores needed one bridge file, and that banners in Act 3 would pile up. The parent wrote the contract (types, layout, desktop store, note rule, ticker, stubs) with tests, then three agents built the shell, the apps and the state in separate git worktrees with exclusive files, and merged with C, A, B order. The `.kiro` specs were rewritten from the code: desktop-shell, apps, predecessor-notes were added and public-site, desk, game-state, text-effects, audio and endings were rewritten.

### Demo shots (under 3 minutes, v7)
1. 0:00-0:20 The bare desktop, Mail badge, the offer email, press "Open the staff portal". Hold on the whole desktop first.
2. 0:20-0:45 Browser: confirm address, bus, cat, coat. Sign in, press "Keep it quiet".
3. 0:45-1:15 `?press=1` start: Desk and Chat open, the banner from R., press the file (0.9 s download), Notes opens. Hover a comment; in a letter the spotlight shows a hidden line.
4. 1:15-1:50 On air: ON AIR lights in the menu bar, the inbox scrolls, the mic meter goes red, text breaks. The desktop falls to 1998 with the 650 ms break. Hold.
5. 1:50-2:25 1986, then 1974. The menu clock reads 04:45 while the Desk header says "Shift 03:10". The Trash icon turns full; open it.
6. 2:25-2:50 The 4B letter, Vic reads it, the Browser opens the Team page, ND-07 changes to Missing.
