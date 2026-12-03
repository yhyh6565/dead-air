# Devpost form text: Dead Air

Paste each part into the matching field. Every number below was read from the repo or a fresh run on 2026-12-03. Items marked `[TODO: owner]` only the owner can fill in.

**Name:** Dead Air
**Tagline:** A ten-minute horror shift on a radio station's night desk, where every mistake pushes the computer further back in time.
**Category:** Costume Contest
**Try it:** https://yhyh6565.github.io/dead-air/ (no login). Judges: https://yhyh6565.github.io/dead-air/?press=1 skips onboarding.
**Repo:** https://github.com/yhyh6565/dead-air (MIT, `.kiro/` at the root)
**Video:** [TODO: owner: public YouTube URL, under 3 minutes]
**Blog post (Bonus Blog Prize):** [TODO: owner: published post URL]
**Built with:** react, typescript, zustand, vite, vitest, fast-check, web-audio-api, css, svg, github-pages, kiro

---

## Part A. Project description

### Inspiration
Late-night radio listener letters, rule-based horror ("If a letter comes from your address, it isn't from you. Don't approve it."), and old office software. I wanted horror that comes from doing an ordinary job carefully, in a browser, with no jump scares, no gore, no images and no recorded sound.

### What it does
You are ND-07, the new letter screener at Night Signal FM. The whole game runs on one fictional workstation: a menu bar, a Dock, and six app windows (Mail, Browser, Desk, Chat, Notes, Files).

- An offer email starts the shift. The HR portal asks you to confirm your address, your bus, your cat and your coat.
- At the desk you read listener letters and choose which go on air. The host, Vic, needs a letter in the Next-on-air slot before the bar runs out. If the slot is empty, he reads the top letter himself.
- Some lines only change under a small spotlight at your cursor. Nothing marks them.
- Your predecessor R. sends nine handoff rules as a file in chat. The file loses a rule each time you reopen it, and is deleted after the third close. Earlier night-desk workers left notes that arrive during the shift in Mail, Chat, Downloads and the Trash.
- Each mistake (dead air, a wrong letter on air, a loud desk, answering a name question) moves the whole computer back one era: 2026, 1998, 1986, 1974. The windows, Dock and motion wear out with it. The letters get closer to your home.
- Late mechanics: a colleague who posts a garbled burst that says your name and is then marked "(deactivated)", a flood that turns the desk text into a hidden line you never read, and a loud desk whose clicks come back 7 seconds later.
- When a letter airs, Vic reads it out in a caption, and he reads the hidden lines, so you learn afterwards what you really put on air. One letter passes every rule in the handoff and is still wrong: its weather line repeats an old broadcast word for word.
- The computer notices you. Leave the tab during the shift and its title changes; come back after 20 seconds and a banner notes the idle desk. After an ending, the next visit opens on a different offer email.
- Chat is a messenger with rooms (#night-desk, a private room with Vic, and one room per deactivated user). Mail is a webmail client. The broadcast state (ON AIR, listeners, desk mic) lives in the Desk window, not in the computer's menu bar.
- Three endings: Dead Air (a clean shift), Home, and Missing. Failure is real: after Missing, ND-08 signs in at the start of the same act.

### How I built it
- React 19, TypeScript (strict), Zustand, Vite. Everything runs in the browser. No server, no images, no web fonts. Visuals are CSS and inline SVG. Sound is generated with Web Audio and stays off until the player chooses.
- Game rules are pure functions in `src/state/rules.ts`. The store only calls them. That is what made property testing cheap.
- All in-world text lives in `src/data/`, never in components. A content lint keeps the fourth wall closed.
- `npm test` today: 54 test files, 450 tests, all passing (fresh run). It includes fast-check properties for the rules, a content lint, and a balance simulation that plays 200 seeded shifts each for a careful, a rushed and a reckless player.
- GitHub Pages deploys on every push to `main`, and the deploy runs the tests first. 115 commits and 39 merged pull requests, each through CI.

### Challenges
- **Content that unit tests could not judge.** A careful player could not win because real letters ran out. Every test was green. I turned the finding into a "fair supply" test that started red.
- **Keeping horror readable.** The screen breaks, but letters, chat and the clock must stay legible.
- **Observation is not fear.** My first design had the game state facts about the player. A playtest-style talk showed that was not scary. Consequence and contamination were. That became the v6 mechanics (`docs/design-v6-horror.md`).
- **Parallel agents.** In Day 4 two agents shared one working tree and one commit swept in another's file. Separate git worktrees fixed it.

### Accomplishments
- One idea carries the game: the machine ages as you fail.
- A separate reviewer session found a real blocker before merge: the flood overlay used `inert`, so clicks passed through the "lock" (`docs/reviews/pr12-review.md`).
- Five read-only cross-check agents found 8 continuity conflicts and 13 meaning-level fourth-wall lines that my word-list lint could not see.

### What I learned
- A test that starts red is a better brief than a paragraph.
- "Green locally" is not "green in CI" unless the runtime matches. My first deploy failed because local Node was 24 and the runner was Node 20.
- The agent that writes content should not grade it.

### What's next
Known limits I did not fix before the deadline (from `HANDOFF.md`):
- The simulated careful player never gains exposure, so balance numbers say little about reading time.
- The wheel and key noise thresholds were chosen by an agent, not by design.
- The flood and echo were verified in jsdom only. No real screen reader or real 60 Hz laptop test yet.

---

## Part B. How Kiro was used

### 1. IDE, CLI, Web or Crew?
- **Kiro Crew**, the whole way through, from the first spec on 2026-11-30 to the last PR. I am a product manager, not an engineer: I talked to one Crew session in the dashboard, and it planned, wrote specs, and spawned sub-agents for the building.
- What Crew added: parallel sub-agents, each in its own git worktree; a per-task model choice (a light model such as Claude Haiku for research and lookups, a stronger model for design and review); separate reviewer sessions with clean context; and long-running work that reported back while I kept talking.
- I did not use the Kiro IDE or CLI directly.
- Why it mattered: a review session that did not write the code is a different session, which is what let it catch the `inert` bug. A late "fresh eyes" agent with no memory of the project played the game cold and wrote the scare pass (PR #37).

### 2. Custom agents
`.kiro/agents/` has 11 agents.

| Group | Agents | Job |
|---|---|---|
| Builders and reviewers (Days 1-4) | state-engineer, ui-builder, effects-audio, copywriter, qa-player, game-director | Each owns files. qa-player drives the browser through Playwright MCP. |
| Read-only cross-validation (added 2026-12-01 by a Crew bot) | fair-solver, cold-reader, lore-keeper, wall-linter, pacing-critic | Check content and never edit. |

The rule: the agent that writes content never grades it. For example, fair-solver may read only the rules and letters, not the answer field:

```json
{ "name": "fair-solver",
  "tools": ["read"],
  "prompt": "You are a cold solver for Dead Air. You may read ONLY the handoff rules ... Do NOT read docs/game-design.md or any kind/answer field. ..." }
```

The five ran in parallel as separate Crew sessions. Findings: cold-reader scored dread per file (`chat.ts` weakest at 2.0/5, `ladder.ts` strongest at 3.4). fair-solver found that R4 never says "reject", so the duplicate letter needs memory. lore-keeper found 8 continuity conflicts. wall-linter found 13 lines that the word list missed. pacing-critic found that Acts 2-3 repeat one loop about 40 times.

### 3. Agent hooks
Four hooks in `.kiro/hooks/`:
- **Test on save:** `npm test --silent` when `src/state/**`, or a test file, is saved.
- **Content lint:** `node scripts/lint-content.mjs` when data or UI text changes.
- **Reduced-motion check:** when a new effect or shell component is created, an agent checks it has a `prefers-reduced-motion` fallback.
- **Kiro notes after each task:** an agent appends to `docs/kiro-notes.md`, which fed this write-up.

The content lint caught a line in my own design doc on its first run: ladder letter L4 broke my rule R13.

### 4. Spec-driven development vs vibe coding
Both, with a clear split.
- **Spec-driven:** 9 specs in `.kiro/specs/` (game-state, desk, desktop-shell, apps, predecessor-notes, text-effects, audio, endings, public-site), each with EARS requirements, design and tasks. Two independent design reviews found blockers before any code: a rule-following player could lose in Act 4, and reduced motion could soft-lock the game. When the design changed (v5, then v7) I rewrote the specs rather than patching them.
- **Where specs were not enough:** content. The first playtest showed the inbox ran out of real letters. I fixed that with a test that started red, not with more prose.
- **Where agents got it wrong:** two parallel agents guessed a CSS token (`--color-text-faint`) that did not exist. Agents picked the wheel and key noise thresholds with no design basis. The v6 flood shipped with an `inert` bug until a reviewer found it.
- **Vibe-style work:** the late polish was iteration by feel. The scare pass (PR #37) came from a cold playtest by a fresh agent, not from a spec. The night-window art (PRs #38 to #40) went through three redraws: a generated image served only as a composition reference, and the final drawing is hand-written SVG compared side by side with it. The specs were rewritten from the code afterwards.

### 5. Steering docs
`product.md`, `tech.md`, `structure.md` and `copy.md` in `.kiro/steering/`. `tech.md` fixes the stack, the "rules are pure functions" decision and the reduced-motion requirement. `copy.md` is the fourth-wall rulebook: no "player", "level", "game", "click" or "save" in-world, no exclamation marks, logs show an action and a time and never say why. Agents received these on every task, so I did not repeat the tone in each prompt. Steering was rewritten for v7 after the freeze.

### 6. MCP
`.kiro/settings/mcp.json` configures Playwright MCP. The qa-player agent plays the real build in a browser. It found the "careful player cannot win" problem and later checked all three endings, and an accessibility pass found buttons that stayed tabbable under an open panel, which a mouse user never hits.

### 7. Property-based testing
fast-check is used in 10 test files. `tests/state/rules.test.ts` and `tests/state/v6rules.property.test.ts` cover rules such as: exposure stays between 0 and 5, exposure never goes down within an attempt, the clock never goes back, the slot holds at most one letter, the burst count never goes down, and the broadcast delay is exactly 7 s. `tests/state/notes.property.test.ts` checks note unlocks (monotone, no duplicates, sorted). Its first run found a real bug: float steps summed to 119.99999, so Act 2 never ended. Fixed with a tolerance at act boundaries.

### 8. Kiro powers
Not used. Playwright MCP covered the one outside tool the project needed.
