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
