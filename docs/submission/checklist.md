# Submission checklist: Dead Air (checked 2026-12-03 ~23:30 KST)

Deadline: 2026-12-04 2:00 PM PT = 2026-12-05 07:00 KST. Target submit: 2026-12-04 20:00 KST (`HANDOFF.md`).

**Caveat:** I could not open the official Rules page (HTTP 403, no browser installed). The items below come from your brief and the rules as other entrants describe them. [TODO: owner] Read https://kiroween.devpost.com/rules once and compare.

Status: **ok** = verified live now. **missing** = not done. **user-must-do** = only you can do it.

| # | Item | Status | Evidence (read live) |
|---|---|---|---|
| 1 | Repo is public | ok | `gh repo view yhyh6565/dead-air --json visibility` returned `PUBLIC`, `isPrivate:false` |
| 2 | OSI license detected in About | ok | `licenseInfo` = `{"key":"mit","name":"MIT License"}`. `LICENSE` is tracked. |
| 3 | `.kiro/` at the repo root | ok | `git ls-files .kiro` lists 47 files: steering (4), specs (9 folders), hooks (4), agents (11), settings/mcp.json |
| 4 | `.kiro/` is not gitignored | ok | `git check-ignore -v .kiro` printed nothing, exit 1. `.gitignore` says "Never add it here." |
| 5 | Live URL works | ok | `curl` to https://yhyh6565.github.io/dead-air/ returned HTTP 200. Latest Deploy run on `main` (3fd5af0): success. |
| 6 | Repo About has homepage and description | ok | `homepageUrl` = the live URL. `description` = "Dead Air: a short browser horror game for Kiroween 2026". |
| 7 | `origin/main` has everything | ok | Local `main` and `origin/main` are both 3fd5af0. Working tree clean except the 4 new files in `docs/submission/`. |
| 8 | Tests pass | ok | Fresh `npm test`: 54 files, 450 tests passed. |
| 9 | Category chosen | ok in repo, user-must-do on form | README says Costume Contest. Pick it on Devpost. |
| 10 | Demo video under 3:00 | **missing** | A local file exists: `~/.kiro/crew/workspace/.era-shots/video/out/dead-air-demo.mp4`, 97 s long, saved at 18:30 today. It is older than PRs #31 to #39 (radio look, scare pass, night window), and shorter than the 2:30-2:50 target in `docs/submission/video-script.md`. Re-record. |
| 11 | Video on public YouTube | user-must-do | Not uploaded. Visibility must be Public. No URL yet. |
| 12 | No copyrighted music | ok | The recorder output is silent by design (headless video, no voice-over). The game has no audio files: sound is generated with Web Audio (`README.md`; no `.mp3/.wav/.ogg` found in `src`). If you add a soundtrack, use only music you own or that is license-free. |
| 13 | Video link in Devpost form | user-must-do | `[TODO: owner]` in `devpost-writeup.md`. |
| 14 | Devpost text pasted | user-must-do | Text ready in `docs/submission/devpost-writeup.md`. Resolve its `[TODO: owner]` lines first. |
| 15 | Bonus Blog Prize: post published | user-must-do | Draft in `docs/submission/blog-post.md`. Publish on a third-party site (dev.to, Hashnode or Medium), mention "Kiroween Hackathon 2026", then add the URL to the Devpost form and to the top of the post's links. |
| 16 | Blog: screenshots added | ok | Six fresh shots in `docs/submission/images/` (2026-12-03, current main). Upload them in the blog editor. |
| 17 | Optional: "Best Kiro Crew App" prize | user-must-do (decision) | Other 2026 entries enter this. Dead Air's game does not use Crew at runtime, only the build did. Decide if it fits; check the rules. |
| 18 | README numbers are current | ok | README now says 450 tests. The old draft `docs/submission/devpost.md` was removed so it cannot be pasted by mistake. |
| 19 | README says "Built with Kiro" section matches | missing (small) | README lists steering, specs, hooks, agents, MCP. It does not mention the 5 read-only agents or `docs/research/`, `docs/reviews/`. Optional. |
| 20 | GitHub topics | missing (small) | `repositoryTopics` is empty. Optional: add `kiro`, `kiroween`, `horror-game`. |
| 21 | Live URL fresh-window check | user-must-do | `HANDOFF.md` item 8: open the live URL and `?press=1` in a private window. Desk and Chat open, nothing else. |
| 22 | PR #19 still open | note | "docs: desktop OS framing proposal (Relay OS)" is OPEN. `HANDOFF.md` says no "OS" in the game's name. Close or ignore; it does not affect `main`. |
| 23 | Old draft text conflicts with the new one | ok | Old draft removed. Paste only `devpost-writeup.md`. |
| 24 | Sound and "best on desktop" notes | ok | Sound off by default per README. Desktop-first per steering. |
| 25 | Rules say third-party assets are disclosed | ok | README "Code and assets" section lists libraries and states that no audio, images or web fonts are shipped. |
| 26 | Submit before deadline | user-must-do | Press Submit on Devpost, and confirm the project shows as "Submitted", not "Draft". |

## Missing, in order of risk
1. Demo video: re-record against current `main`, under 3:00, upload as public YouTube.
2. Blog post: add screenshots, publish, add URL to the Devpost form.
3. Fill the two remaining `[TODO: owner]` links (video URL, blog URL); upload the six blog images.
5. Read the official Rules page once to confirm blog and video requirements.
