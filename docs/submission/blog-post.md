<!--
BONUS BLOG PRIZE: REQUIREMENTS (read this, then delete this comment before publishing)

STATUS: I could NOT read the official Rules tab. kiroween.devpost.com/rules and the overview returned HTTP 403 to
the fetch tool, and the browser tool was not installed. What follows is second-hand and must be checked by the owner.
[TODO: owner] Open https://kiroween.devpost.com/rules and confirm every line below before you publish.

What is confirmed from public sources:
- The prize exists. A 2026 Devpost entry describes the pool as "$100,000 Cash across 15 Cash Winners + 100 Bonus Blog Prize Winners":
  https://devpost.com/software/specterspec-kiroween-auditor
- Deadline for the whole entry: 2026-12-04 2:00 PM PT (= 2026-12-05 07:00 KST): https://kiro.dev/events/
- Four categories this year: Resurrection, Frankenstein, Skeleton Crew, Costume Contest:
  https://dev.to/leethone/kiroween-2026-frankenmcp-stitches-mcp-servers-into-one-monster-h5a
  Dead Air is entered in Costume Contest (README.md).
- A "Best Kiro Crew App" prize also appears in 2026 entries: https://dev.to/sw_d22bda9c33c1dd3f0e/ghost-foreman-your-agents-work-you-have-a-life-built-with-kiro-for-kiroween-2026-35p0

What other entrants say the blog rules are (NOT verified against the rules page):
- Publish on a third-party platform (dev.to, Hashnode, Medium or your own site), not only on Devpost.
  Source: https://dev.to/richard_chua_a60c48a2ea11/i-built-an-ai-courtroom-where-four-monsters-argue-with-each-other-built-with-kiro-for-the-4h59
- The post must name "Kiroween Hackathon 2026". This draft does, in the first line and the last.
- Many entrants add the hashtag #KiroweenHackathon26 and the Kiro tag. Not confirmed as required. This draft includes both; harmless.
- Entrants link the post from their Devpost project page. Whether the form has a dedicated field: [TODO: owner check].
- Length and deadline for the blog alone: not found. Assumed same deadline as the entry. This draft is about 2,100 words.

Publishing checklist: upload the six images from `docs/submission/images/` in the editor (dev.to does not read repo paths), publish publicly, tag `kiro`, `hackathon`, `webdev`, `gamedev` (dev.to allows 4), add the post URL to the Devpost form.
-->

# I built a horror game where the computer gets older every time you fail (Kiroween Hackathon 2026)

You are the new night-desk worker at a radio station. You read listener letters and decide which go on air. Your predecessor left nine rules. Every time you reopen the file, it forgets one.

That is **Dead Air**, my entry for the **Kiroween Hackathon 2026** (Costume Contest). It runs in a browser in about ten minutes, with no images and no audio files. This post is about how it was built with Kiro, and where I got things wrong on the way.

![The 2026 desktop: the offer email in Mail](images/01-offer-email.png)

## The game in one paragraph

All of it runs on one fictional workstation: a menu bar, a Dock, Mail, a Browser, the Desk, Chat, Notes and Files. Each mistake (dead air, a wrong letter on air, a loud desk, answering a question about your name) moves the whole computer back one era: 2026, 1998, 1986, 1974. The windows, the Dock and the motion wear out with it. The letters start describing you: your bus, your cat, your door. At the end, a letter arrives from your own address. Rule R8 says: "If a letter comes from your address, it isn't from you. Don't approve it."

Play it: https://yhyh6565.github.io/dead-air/ . Judges can add `?press=1` to skip the onboarding and land on the desk.

## Specs first, and why I did it

I wrote steering files before any code: `product.md`, `tech.md`, `structure.md` and `copy.md`. The last one is the fourth-wall rulebook. In-world text never says "player", "level", "game", "click" or "save". Logs state an action and a time, and never say why.

Then I wrote specs, each with EARS requirements, a design and tasks. Here is a line from `.kiro/specs/game-state/requirements.md`:

```
R4. The system shall keep exposure as an integer from 0 to 5.
    It shall never decrease within one attempt.
R10. When the bar ends with the slot empty, the system shall mark the top
     inbox letter aired and add exactly 1 exposure, whatever that letter is.
```

Two design reviews by separate agents ran before the first line of game code. They found a rule-following player could lose in Act 4, and reduced motion could soft-lock the game. Both were cheap to fix in a document and would have been expensive to fix in code. That is the honest case for specs here: the cheapest bugs are the ones you find in prose.

## Where specs were not enough

A spec does not tell you whether the content works. On the first browser playtest, a Playwright MCP agent found that a careful player could not win. The inbox ran out of real letters. All unit tests were green.

So I turned the finding into a test before writing more content: a "fair supply" check that real letters have arrived before each bar ends. It was red on purpose. The copywriter agent's task was "make it green". Later I added `tests/sim/balance.test.ts`, which plays 200 seeded shifts each with a careful, a rushed and a reckless player, and fails CI if the Missing rates drift.

I also want to be plain about what is still weak. From `HANDOFF.md`, Known limits:

- The careful player in the simulation never gains exposure, because it knows every letter's kind. A rule-following browser bot reached the Home ending. The simulation cannot measure reading time, which is where the tension lives.
- The wheel and key noise thresholds were chosen by an agent, not by design.
- The screen flood and the echo were checked in jsdom, not in a real browser run of the lock.

## Property tests found a bug on their first run

The game rules live in `src/state/rules.ts` as pure functions. The store only calls them. That makes them easy to attack with fast-check:

```ts
// tests/state/v6rules.property.test.ts
it('burst count never goes down, starts after the delay and reaches n', () => {
  fc.assert(fc.property(
    fc.integer({ min: 1, max: 8 }),
    fc.array(fc.integer({ min: 0, max: 20_000 }), { maxLength: 20 }),
    (n, ts) => { /* ... */ }
  ));
});
```

On Day 1 a property test failed on a generated case: floating-point steps summed to 119.99999, so Act 2 never reached its 120-minute boundary and never ended. I would not have found that by playing. The fix was a tolerance at act boundaries. The property stayed in the suite.

A fresh `npm test` today: 54 files, 450 tests, all passing. fast-check appears in 10 test files.

## Hooks, and a lint that caught my own design doc

There are four hooks in `.kiro/hooks/`. One runs the content lint whenever data or UI text changes:

```json
{
  "name": "Content lint",
  "when": { "type": "fileEdited",
            "patterns": ["src/data/**/*.ts", "src/desk/**/*.tsx", "src/apps/**/*.tsx"] },
  "then": { "type": "runCommand", "command": "node scripts/lint-content.mjs" }
}
```

On its first run the lint failed on a line in my own design doc. Ladder letter L4 broke my own rule R13 (every ladder letter must mention the desk). The bug was in the spec, not in the code. Because the lint runs inside `npm test`, spec text and data are checked together.

## Agents that never grade their own work

There are 11 agents in `.kiro/agents/`. Six build or review: state-engineer, ui-builder, effects-audio, copywriter, qa-player, game-director. Five more are read-only and exist only to check content: fair-solver, cold-reader, lore-keeper, wall-linter, pacing-critic. The rule I gave them is that the agent that writes content never grades it.

After the feature freeze I asked a bot in Kiro Crew to review the game and make it scarier. It wrote the five read-only agents and ran them in parallel as separate Crew sessions. What came back:

- **cold-reader** scored dread per file. `chat.ts` was weakest at 2.0 out of 5. `ladder.ts` was strongest at 3.4.
- **fair-solver** noticed that rule R4 never says "reject", so the duplicate letter needs memory. Some real letters also had creepy hidden lines that no rule covered.
- **lore-keeper** found 8 continuity conflicts. One example: a 03:12 archive letter broke rule R3. ND-04's log end time did not match.
- **wall-linter** found 13 lines that broke the fourth wall by meaning or over-explained. My word-list lint could not see them.
- **pacing-critic** drew a timeline and found that Acts 2 and 3 repeat one loop about 40 times.

The word-list lint and the meaning-level agent catch different things. I now want both.

![The same desk after two mistakes: the 1986 amber terminal](images/04-era-1986.png)

## What the playtest taught me about fear

While talking the game through with the Crew bot, we hit a plain conclusion: a game that says facts about you is not scary. It is only observant. Consequence and contamination are scary. That became `docs/design-v6-horror.md` and three mechanics:

1. **Contamination.** A wrong letter on air makes a colleague (Dana, then Theo) post a garbled burst, then go grey with "(deactivated)".
2. **Flood.** Approving a letter whose hidden line you never read floods the desk with that line, and the clock stops.
3. **Broadcast delay.** If the desk goes loud, your clicks come back exactly 7 seconds later.

For the voice, a cheap research agent on Claude Haiku at low effort collected techniques from Korean Naples-style rule horror, Japanese 2ch sharekowa, creepypasta, SCP and Local 58. Its useful finding is in `docs/research/contaminated-voice.md`: typos read as carelessness, not wrongness. So the contaminated lines are run-together, stretched or oddly polite, never mashed keys.

![Chat: a file from R., a deactivated user](images/03-chat-file.png)

## The review that stopped a bad merge

One session wrote the v6 design and built all three mechanics in [PR #12](https://github.com/yhyh6565/dead-air/pull/12) (201 tests then). A separate reviewer session that did not write the code found a blocker (`docs/reviews/pr12-review.md`). The flood overlay used `inert`. Per the HTML spec, inert nodes are skipped by hit-testing, so clicks went through the overlay to the real desk during the "lock". The 4 should-fixes included clicks during the flood counting as noise, and the echo ignoring reduced motion.

The builder fixed the blocker and two of the should-fixes. The Crew bot decided the other two. One of them, burst lines that explained the horror ("iwasaperson"), was cleaned up in a follow-up PR. PR #12 merged after CI passed (merge commit f2eca0a). The reviewer also said what it did not do: no real-browser run, because headless Chrome crashed in its sandbox. That is why the flood is still on my known-limits list.

## Things that went wrong with agents

- Two agents wrote in one working tree. One commit swept in another agent's unstaged file. The code was right and the history was muddled. After that, every parallel writer got its own git worktree. The later merges had no conflicts.
- Two parallel UI agents used a CSS token name that did not exist (`--color-text-faint`). I now put the token list in each brief.
- My first deploy failed. Local Node was 24, the GitHub runner was Node 20, and Vitest 5 needs 22.12 or newer. "Green locally" proved nothing. A `.nvmrc` and a CI workflow on every PR closed that gap.
- A sort change made every tick write the store. The balance simulation passed on my machine, then timed out on a slower CI runner. The fix was no write when the order is unchanged, and a longer test timeout.

## The setup

The stack is React 19, TypeScript in strict mode, Zustand and Vite, deployed to GitHub Pages. Everything runs in the browser. Sound is generated with Web Audio and is off until you choose it. Pointer handlers write CSS variables, so the cursor spotlight does not re-render React.

Kiro features used: specs, steering, hooks, custom agents, Playwright MCP, property-based tests. I did not use Kiro powers. All of it ran through Kiro Crew: I am a product manager, not an engineer, and I worked by talking to one Crew session in the dashboard. It wrote the specs and spawned the sub-agents, each in its own git worktree, with a light model for research and a stronger one for design and review.

## What I would tell another builder

1. Write the checks that your content must pass before you write the content. A red test is a better brief than a paragraph.
2. Let a different agent grade the work. The five read-only agents found 8 continuity bugs and 13 wall breaks I had not seen.
3. Say what you did not test. My known-limits list is in the repo.

![1974: the letter from your own address, and your window](images/05-letter-4b-1974.png)

![The Missing ending: ND-07 on the Team page](images/06-missing-ending.png)

![The spotlight: only the words under the cursor change](images/02-spotlight.png)

## Links

- Play: https://yhyh6565.github.io/dead-air/ (judge path: `?press=1`)
- Code (MIT, `.kiro/` at the root): https://github.com/yhyh6565/dead-air
- Video (under 3 minutes): [TODO: owner: YouTube URL]

Built for the Kiroween Hackathon 2026. #KiroweenHackathon26 #kiro
