# Devpost write-up: Dead Air

Paste each section into the matching Devpost field.

**Tagline:** A ten-minute horror shift on a radio station's night desk, where every mistake pushes the computer further back in time.

**Live app:** https://yhyh6565.github.io/dead-air/ (no login). Judges: https://yhyh6565.github.io/dead-air/?press=1 skips onboarding.
**Repo:** https://github.com/yhyh6565/dead-air (MIT, `.kiro/` at the root).
**Category:** Costume Contest.

## Inspiration
Late-night radio listener letters, rule-based horror ("If a letter comes from your address, it isn't from you. Don't approve it."), and old office software. We wanted horror that comes from doing an ordinary job carefully, in a browser, with no images or recorded sound.

## What it does
You are ND-07, the new letter screener at Night Signal FM. The whole game runs on one fictional workstation: a menu bar, a Dock, Mail, a Browser, the Desk, Chat, Notes and Files.
- An offer email tells you the shift starts tonight. The HR portal asks you to confirm your address, your bus, your cat and your coat.
- At the desk you read listener letters and choose which go on air. The host, Vic, needs a letter in the slot before the bar runs out. If the slot is empty, he picks one himself.
- Some lines only change under a small spotlight at your cursor. Nothing marks them.
- Your predecessor R. sends their handoff rules as a file in chat. It loses a rule every time you reopen it, and it is deleted after the third close. Five earlier night-desk workers left notes for their own successors; they unlock during the shift in Mail, Chat, Downloads and the Trash.
- Each mistake (dead air, a wrong letter on air, a loud desk, answering a name question) moves the whole computer one era back: 2026, then 1998, 1986 and 1974. The windows, the Dock and even the motion wear out with it. Letters about the desk get closer to your home.
- Three endings: Dead Air (a clean shift), Home (you made it back) and Missing.

## How we built it
- React 19, TypeScript (strict), Zustand and Vite. Everything runs in the browser. No server, no images, no web fonts: CSS, inline SVG and Web Audio only.
- 355 tests (Vitest + fast-check), including property tests for the game rules, a content lint that keeps the fourth wall closed, and a balance simulation that plays 600 shifts on every CI run.
- Deployed to GitHub Pages; every pull request runs CI first. More than 25 pull requests merged.

## How we used Kiro
- **Specs first.** Every system has a spec in `.kiro/specs/` with EARS requirements, a design and tasks: game-state, desk, desktop-shell, apps, predecessor-notes, text-effects, audio, endings and public-site. Two design reviews by separate agents found blockers before any code: a rule-following player could lose in Act 4, and reduced motion could soft-lock the game. When the design changed (v5, then v7), the specs were rewritten, not patched, and re-checked against the code.
- **Steering.** `product.md`, `tech.md`, `structure.md` and `copy.md` hold the decisions every agent must keep. `copy.md` holds the fourth-wall rules: in-world text never says "game", "level" or "click", logs show only actions and times, and nothing explains the horror.
- **Hooks.** Tests run on save, the content lint runs on data changes, a reduced-motion check runs on effects and shell CSS, and a reminder keeps the build notes current.
- **Custom agents.** `.kiro/agents/` has 11 agents: state-engineer, ui-builder, effects-audio, copywriter, qa-player, game-director, lore-keeper, wall-linter, fair-solver, cold-reader and pacing-critic. For v7 the parent wrote a shared contract (types, layout, desktop store and the note-unlock rule, with tests). Then three agents built the shell, the apps and the state at the same time, each in its own git worktree with its own files. They merged with no conflicts.
- **MCP.** Playwright MCP let a QA agent play the real build in a browser to all three endings. It found what unit tests could not: a careful player once could not win because real letters ran out. That became a "fair supply" content test that had to turn green before more letters were written.
- **Property tests.** fast-check found a floating-point bug on its first run: the clock stopped at 119.99999 and Act 2 never ended.
- **Powers:** not used.
- **Where we worked:** the Kiro Crew dashboard drove the Kiro agents (spec writing, parallel builds, reviews and browser QA). We did not use the IDE.

## Challenges
- Keeping horror readable. The screen gets broken, but letters, chat and the clock must stay legible, so the pixel crush only touches headings.
- Fairness under pressure. Every rule a player needs is in R.'s notes before it can hurt them, and a content test checks that each act supplies enough real letters.
- Parallel agents in one folder mixed their commits. Separate worktrees and a contract written first fixed it.

## Accomplishments
- One idea carries the whole game: the machine wears out as you fail. The colours, the Dock, the window motion and the clock all fall back together.
- Zero console errors across full browser runs to every ending.

## What we learned
- A test that starts red is a better brief than a paragraph.
- "Green locally" is not "green in CI" unless the runtime matches. Our first deploy failed on Node 20.

## What's next
- A waveform display for the desk mic, DMs from Vic, and more predecessor notes for later desk codes.

## Built with
react, typescript, zustand, vite, vitest, fast-check, web-audio-api, css, svg, github-pages, kiro
