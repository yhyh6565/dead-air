# v7 design review (independent)

Reviewed: PR #20, branch `docs/v7-desktop` at 0f81633. Files: `docs/game-design.md`, `docs/design-v7-desktop.md`, `docs/plan.md`, `HANDOFF.md`, against `src/**`, `tests/**`, `.kiro/**` in the same tree.
Reviewer role: game designer (puzzle fairness, horror pacing) and front-end architect. I did not write the design. Date: 2026-12-02.

## Verdict

**Go with fixes.** The idea holds together and all seven binding decisions are met on paper. Four things must change before the three agents start (B1 to B4). The schedule is not 9 h: the plan's own task table sums to about 26 agent-hours (not 17) and the critical path is about 11 h (not 9). Apply the pre-cuts below now, not at 12:00 on 12/3.

## Blockers (fix before T00)

| # | Problem | Where | Fix |
|---|---|---|---|
| B1 | `useDesktop` (T06, owner A) is needed by B's FilesApp, NotesApp and Chat `FileCard` (`openNote`, `closeNote`, `deliverNote`, H1 counter). The contract commit ships it as no-ops, so B cannot pass its own tests until A merges. Merge order C, A, B also means B's tests run last. | `plan.md` T00, T06; design 4.1, 11.1 | Move T06 (desktop store, tests W1 and H1) into the contract commit (parent) or to agent C. Real implementation, not stubs. Then A has about 6 h, C about 5.5 h |
| B2 | Banner and chat-file types are missing from the contract. `ChatLine` has no `file?: NoteId`, `ChatFrom` has no `'K.'`. `Banner.target` is a `WindowId` only, so a Directory banner cannot open the Browser on the Team page, and a Trash or Files banner cannot pick a folder (`folder?` exists, `page?` does not). `Banner.app` has no Browser or Desk value. | design 4.1, 7.1; `src/data/chat.ts` | In T00 add to the contract: `ChatLine.file?: NoteId`, `ChatFrom` += `'K.'`, `Banner.page?: BrowserPage`. C writes the chat data, B renders it, so the type must exist first |
| B3 | Nothing assigns the glue between the two stores. (a) Who opens Desk and Chat at the sign-in to desk change (`phase` `signin` to `desk`)? Only `url.ts` is named. (b) Who calls `resetForShift()` on `retry()` and `resetAll()` on `newShift()`? `store.ts` is C's, `desktop.ts` is A's. (c) `beginFlood` and `endFlood` setting `held` makes `store.ts` import `desktop.ts` (C imports A). (d) nd06 is delivered twice: the chat script (`C1`, `on: 'signin'`) and `notesDue` (N5 lists nd06 as due). That gives two banners, or one silent and one loud on `?press=1`. | design 4.3, 7.1, 8; `plan.md` T02, T06 | One subscriber file, owned by C (`notesBridge.ts`, rename `desktopBridge.ts`), does (a) and (b) by watching `phase` and `deskCode`. Delete `held`: `BannerHost` reads `useGame.locked` directly. Remove nd06 from `notesDue` (chat script owns it, bridge only records it). Fix N5 to "nothing due" |
| B4 | Pre-shift state is undefined for the Dock and Browser. The Dock always shows Desk, Chat, Notes, Files, Trash at boot, but `openWindow('desk')` is "ignored" when `phase !== 'desk'`, so the icon does nothing and gives no feedback. On `?press=1` the Browser, Mail and Files are one press away, with no defined page (`page` mirrors `phase`, which is `desk`), and the offer email still shows "Open the staff portal". | design 3, 8; game-design 3.3, 13 | Pick one rule: before sign-in, Desk, Chat, Notes, Files and Trash are shown but `aria-disabled` with no dot or badge. Default Browser page during the shift is `home`. In shift, the Mail link reads as plain text (no link) once `phase === 'desk'`. Add all three to section 8 and to `judge.test.tsx` |

## Should fix

| # | Problem | Where | Fix |
|---|---|---|---|
| S1 | **R.'s file is too fragile.** "Switching files in Notes counts as a close" means a note banner pressed while R.'s page is open can burn the third close. The player's core loop is "check it against R.'s notes", yet two checks cost R7 and R4. Notes arrive in Act 2 and 3, exactly when the reader is cross-checking. R4 is the rule the 03:50 duplicate depends on, and D.'s note, the only restatement, arrives after it (S3). Every reopen is also unannounced, so the first loss is not learnable. | game-design 7 step 2; design 7; plan T16 | Keep the user's rule (reopen loses R7 then R4, gone after the third close). Drop the invented "switching files = close" rule: only closing the Notes window or reopening R.'s file from a closed Notes counts. A banner for another note opens in Notes only when R.'s page is not on screen; otherwise it opens after R.'s is closed, or the banner target is Files. Tell qa-player to test this path |
| S2 | **Banner and event pile-up in Act 3.** The Act 3 clock is 2.11 s per game minute. Dana 03:00 (0 s), S. at 03:10 (21 s), Theo 03:18 (38 s), Vic's name question 03:30 (63 s), duplicate letter 03:50 (105 s), D. at 03:52 (110 s), all on a 20 s bar, plus Trash banner and possibly a Directory banner. Banners last 6 s, one at a time, so the queue is full for most of Act 3. | game-design 4, 8; design 7.1 | Notes give no banner in Act 3, badge only (also removes a banner from the flood wait). Move S. to `clock 118` (02:58) or Act 2 only. Chat lines do not produce banners; state it in game-design 3.5 (currently silent) |
| S3 | **D.'s fallback is 4 real seconds after the duplicate.** 03:52 minus 03:50 is 2 game minutes, about 4.2 s. The note either lands as noise or as too-late help. Its other trigger, "first scroll-up attempt", fires on a casual wheel-up in Act 2 (the edge counts any attempt), so the note usually arrives early and unexplained. | game-design 8; design 7.1 (`clock 172`) | Fallback `clock 160` (03:40, about 40 s before the duplicate). Count `scrollUp >= 2`. Add a content test: D.'s clock trigger is at least 10 game minutes before 03:50 |
| S4 | **Files vanishes from the Dock in the last era**, but J., S. and ND-07 arrive in Downloads and R.'s file sits there. In era 3 the Files badge is invisible. ND-07 has no banner, so after a Missing ending at exposure 3 (retry starts in that era) the ND-07 note cannot be found without the spotlight. Also a11y 15 says banners are "reached from the Dock badge". | game-design 3.3, 8, 9.2, 15 | Keep Files and Trash always visible. Hide only Mail and Browser in 1974. Or cut the Dock gaps (they are on the cut list anyway) |
| S5 | **M.'s note and the two clocks.** Arrival "first dead air or 02:15" can come after exposure 2, and the note is optional, so a judge may never see it while the menu clock reads 04:45 for about 6 minutes. "I went by the corner" does not say which clock is wrong. The note also arrives at the first dead air and says "When it is quiet, sign out", but there is no sign-out until Act 4. | game-design 8, 9.3; design Q4 | Add trigger `exposure >= 2` to nd01. Change the line to "The clock in the corner and the clock on the desk will not always agree. I went by the corner, and I am not there." Drop dead air as a trigger so "quiet" does not read as an instruction. Keep the Desk header label "Shift 02:14" always visible |
| S6 | **Notes window is too small for R.'s page.** Right column: Chat 28 by 34 percent, Notes 30 by 28 percent. At 1366 by 768 the stage is about 650 px tall, so Notes is about 180 px tall for a 9-rule page with comments and spotlight reading. Desk at 58 by 66 percent is about 430 px for header, inbox, slot, letter and buttons. | design 3 `LAYOUT` | Notes `h: 44`, Chat `h: 30`, Mail and Files may overlap Notes. Raise the small-screen threshold from 900 px to 1100 px. Have the parent measure at 1366 by 768 and 1280 by 720 before T05 |
| S7 | **Focus is hidden behind covered windows.** Chat, Notes, Mail and Files overlap in the right column, but tab order is fixed DOM order, so Tab can land inside a window that is fully covered (WCAG 2.4.11). "Focus on press" is the only raise rule. | design 2, 3; game-design 15 | `focus-within` raises the window (one `onFocus` in `WindowFrame`). Windows fully covered by another get `inert`. Add one test to `tests/shell/windows.test.tsx` |
| S8 | **Effort and file ownership.** Table sums: A 7 h (claimed 4.5), B 6.75 h (5.5), C 4.5 h. Cross-agent selectors: `era.css` (A) styles `.desk-grid`, `.desk-panel`, `.desk-top__onair` and others, which are B's class names (and B changes them). `effects.css` (A) likewise. `desktopTypes.ts`, `format.ts`, `layout.ts` (after T00), `src/ui/base.css`, `Wordmark.tsx`, `NightWindow.tsx`, `src/data/{offer,endings,handoff}.ts`, `tests/smoke.test.ts` have no owner. `TopBar.tsx` and `scrollBack.ts` are owned by B but deleted by the parent. A's `rAF` loop moves from `Desk.tsx` (B) to `Desktop.tsx` (A); with merge order C, A, B two `tick` loops run in between. | `plan.md` ownership table, I01 | Rule: each agent edits the CSS for the classes it creates. B keeps `.desk-*` rules in `desk.css`, including their era variants, using only tokens. A's `era.css` holds root, menu bar, Dock, wallpaper, frames only. Add owners: parent owns `desktopTypes.ts`, `format.ts` until merge, B owns `Wordmark`, `NightWindow`, `data/{offer,endings,handoff}.ts`. B removes the `tick` loop in the same merge A adds it: say so in T05 and T17. B deletes `TopBar.tsx`/`scrollBack.ts`, not the parent |
| S9 | **Existing code contradicts the doc and the plan never changes it.** `src/data/chat.ts` C4-dana is `'Need one more!'` (docs say `"Need one more."`, no exclamation marks). The Canal Row letter (`A2-lastshift`) has `kind: 'staff'`, sender `J.`, `rules: ['R2']`. If it becomes an anonymous listener it must still mention the desk to keep R2, and `kind` must change or the 'staff' kind becomes unused (content test and `types.ts`). | `src/data/chat.ts:45`, `src/data/letters.ts:219`; plan T03 | Add both to T03 with the exact new strings. State in the Canal Row line which words keep R2 true |
| S10 | **Notes counting is spread over three open paths and a missing list.** "Notes empty-state list" is on the cut list, but no section says how a reader opens another file inside Notes. | game-design 18, 3.6; plan T16 | Define: Notes shows one file, opened only from Chat, Files or a banner. No list inside Notes. Remove "Notes empty-state list" from the cut list and say Notes with nothing open reads "No file." |
| S11 | **Performance.** `useNoise` writes `--noise` on the root every change. With one root for all windows, each write invalidates style for the whole desktop (five windows, Inbox, Chat). The era filter `feMorphology` on headings and `backdrop-filter` on two bars stay. | design 5; game-design 16 | Quantize `--noise` to 0.1 steps. Write the pointer vars only on the element under the pointer (already so for `usePointerVars`). Check long frames in I03 with the Browser open, not just five windows |
| S12 | **The 2,500 text-node cap for the flood** is not safe with the Browser Archive or Team pages open, and the cap test must say which windows count. | design 10 | Test: Desk, Chat, Notes, Browser (Archive) open. If over, clone only the focused three windows |

## Fairness and fourth-wall check

| Item | Result |
|---|---|
| Notes vs R1 to R9 | No note contradicts a rule. K.'s "Keep your hands slow" repeats R5. D.'s "Do not go back up the list" repeats R4. S. repeats R6. J. teaches the flood (no rule covers it). All four arrive after the failure they describe, so they explain, they do not protect. That is fine, but do not call them "tutorial" in the Devpost text |
| ND-07 note | "Read the one from 4B last, and do not approve it." gives the Act 4 answer, and only one letter exists in Act 4 so "last" has no meaning. Also: from the third Missing, ND-09 receives a file addressed to ND-08. Cut or rewrite (Q5) |
| Can the note system make the game impossible? | No. Notes never gate anything. R.'s file loss is the only way to be unfairly harmed (S1) |
| Trivially easy? | Slightly: S. plus R6 plus "Not answering costs nothing" makes the name question a free pass. Acceptable |
| Banned words in new in-world lines | Checked every line in game-design 3 to 12 and the note and banner copy: no player, level, game, retry, click, save, exposure, quota, segment, act, and no `!`. The only hit is `Need one more!` in code (S9). "Skip to Desk", "ND-08 sign in", "best on desktop" and "Not now." pass |
| "Every arrival has a banner" (section 8) | False for ND-07 (no banner) and for `?press=1` (silent). Reword to "every arrival in a normal run" |
| Timeline table, section 4 | Act 4 starts at about 11:00, not 10:45 (7:50 plus 190 s). 03:10 is at about 8:11 (table: 8:30), 03:30 about 8:53 (table: 9:10), 03:50 about 9:35 (table: 9:20), 03:52 about 9:40 (table: 9:30). Recompute from `ACTS` in `src/data/timings.ts`. Nit, but the video shot list uses these |
| "Third era" wording | game-design 3.4 says Chat closes "until the third era" and 9.2 says "From the 1986 era". Design 3 uses `eraFor >= 2` (1986). They agree, but "third exposure" in Q4 is a different count. Say "from 1986" everywhere |

## Nits

| # | Where | Note |
|---|---|---|
| N1 | design 7.3 content test | "every author code is ND-01..ND-05" fails for nd06 (ND-06) and nd07. Say "ND-01 to ND-06 and ND-07 for nd07" |
| N2 | design 4.1 | `page` mirrors `phase` and also stores navigation: two sources of truth. Keep one `page`, set it from `goTo`/`signIn` in the bridge |
| N3 | game-design 3.4 | Two of the three round buttons do nothing. Use `span aria-hidden`, not buttons (focus and axe) |
| N4 | game-design 3.1, 3.4 | Floating rounded Dock, left-side round buttons and a frosted bar together read as a familiar OS even in grey. One square Close at the right in 2026 era removes the look-alike risk and two decorative buttons. This is within decision 1 |
| N5 | game-design 3.2 | Menu title "Workstation" is also a software product name. "Night Signal" alone is safer. Low risk |
| N6 | game-design 4 | "Fast reader about 10 minutes" is not possible: Acts 2 to 4 are 8:00 fixed plus about 1:15 of Act 0 plus at least 1:30 of Act 1. Say "about 11 to 13" |
| N7 | game-design 3.5 vs 8 | "Banner never takes focus" and "reached from the Dock badge": when the Dock item is hidden (S4) a keyboard user has no route. Covered by S4 |
| N8 | design 10 | Add risk: R.'s file counted twice if chat card and banner are pressed in the same frame. One counter in `openNote`, ignore calls within 300 ms |

## Q1 to Q5

| # | Recommendation in doc | My answer | Reason |
|---|---|---|---|
| Q1 | A. "Night Signal Workstation", no "OS" word | **Agree** | Ties to the station, avoids the clashes the doc found. Use "Night Signal" in the menu bar (N5) |
| Q2 | A. Full scope, go or no-go 12/3 12:00, cuts in order | **Agree with changes** | Apply cuts 1 to 4 now, because each deletes spec, tests and design text the agents would otherwise spend hours on. Add a checkpoint at 12/3 00:00: A and B each push a branch where Desk and Chat run inside a window frame. If not, go to B. The 12:00 no-go is too late to switch plans (video needs the build by 12/3 evening) |
| Q3 | A. No pause | **Agree** | The bar is the pressure the notes are weighed against. The fix is fewer arrivals during Act 3 (S2), not a pause |
| Q4 | A. Keep 04:45, M.'s note explains | **Agree, with S5** | The disagreement is binding decision 3. The risk is that the note is optional. Add the `exposure >= 2` trigger so it arrives when the clocks first differ, and keep the Desk header label visible. Keep the exposure-2 offset on the cut list |
| Q5 | A. Include ND-07 | **Disagree** | It tells the retry player the answer to the last choice, has no banner and may sit behind a hidden Files icon (S4), and addresses ND-09 with ND-08's file. It costs 0.5 h plus tests plus the chain rule. Cut it. Retry already feels like one system through the Team page |

## Deadline

Task table sum (`plan.md`): A 7.0 h, B 6.75 h, C 4.5 h, parent 1.5 + 1 + 1 + 0.5, X01 2.5 h, K01 1.5 h: about 26 h, not 17 h. Critical path: contract 1.5 + A 7 + integration 2.5 = 11 h, not 9 h. The unattended overnight stretch has no parent check between 18:30 and 09:00.

Under-sized tasks:

| Task | Plan | Realistic | Why |
|---|---|---|---|
| T11 Era surfaces and axe loop | 1 h | 2.5 to 3 h | Four eras by menu bar, Dock, wallpaper, six window frames, 4.5:1 contrast per pair, screenshots |
| I01 Merge three branches | 1 h | 2.5 h | About 14 test files change selectors, TopBar and StaffTab deletion, two tick loops in between |
| T13 Browser | 1.5 h | 2.5 h | Five pages from `PublicSite`, scroll container, address bar, page logic with `phase`, tests |
| T16 Notes | 1 h | 1.5 h | Three open paths, one counter, spotlight inside a window |
| T09 Window frame and layer | 1 h | 1.5 h | Focus, `inert`, Escape, F6, refusals (S7) |
| T15 Files | 1 h | 1.25 h | Two folders, badges, moves, empty states |
| K01 `.kiro` rewrite | 1.5 h | not in the 9 h; do it after the freeze, not in the same PRs |

Fit with the hard limit: feature freeze 12/3 18:00 leaves 12/3 evening and 12/4 for video and Devpost. That works only if the 12/3 12:00 gate is real.

## Cut list (cut first at the top)

| Rank | Cut | Saves | Leaves |
|---|---|---|---|
| 1 | ND-07 note and the `deskCode >= 8` trigger (Q5) | 0.5 h and tests | Missing, retry unchanged |
| 2 | Two decorative window buttons (N3, N4): one Close only | 0.3 h, fewer a11y cases | Window frame |
| 3 | Directory banners | 0.5 h | Team page still shows Dana and Theo gone |
| 4 | Dock text row and hidden items (colour tokens only) | 1 h of T08 and T11 | Era still changes the Dock colours |
| 5 | Era window frames beyond tokens (1986 dashed, 1974 torn) | 1 h | Menu bar, Dock, wallpaper still age |
| 6 | Close "Not now." for Chat (keep it for Desk only) | 0.3 h | Desk still can't close |
| 7 | Exposure-2 clock offset (keep 04:45 at 3 and 4) | 0.2 h | Two clocks still disagree |
| 8 | Back button, Notes empty state | 0.3 h | |
| 9 | Mail app as a separate window: show M.'s note in Files instead; offer email stays in Mail | 0.75 h | One fewer place to look (overload) |
| 10 | Trash banner for D. and R.'s file (badge only) | 0.2 h | Notes still reachable |
| 11 | No-go: ship the live v6 build with the offer email | Everything | Video and Devpost proceed |

Overload advice: the busiest minutes are 03:00 to 03:52. Cuts 3, 9 and 10 plus S2 remove about half the banners there. If only two things are cut, cut ranks 1 and 3.

## Exact doc edits

| File | Section | Edit |
|---|---|---|
| `docs/game-design.md` | 3.5 | Add: "Chat messages do not produce banners, only the badge, except R.'s file at sign-in." Notes in Act 3 give a badge only |
| `docs/game-design.md` | 3.3 | Add: before sign-in, Desk, Chat, Notes, Files and Trash are shown dimmed and do not open. Files and Trash stay visible in every era |
| `docs/game-design.md` | 4 table | Recompute rows from `ACTS`: Act 4 at 11:00, 03:10 at 8:11, 03:30 at 8:53, 03:50 at 9:35, 03:52 at 9:40. Fix the "about 10 minutes" line |
| `docs/game-design.md` | 7 step 2 | Delete "Opening another file in Notes while R.'s is on screen counts as closing it." Replace with "Only closing the window counts." |
| `docs/game-design.md` | 8 table | nd01 trigger: `exposure >= 2` or 02:15 (drop first dead air). M. line: "I went by the corner, and I am not there." nd03 clock 02:58. nd04 clock 03:40. Remove the ND-07 row (or rewrite it, see Q5) |
| `docs/game-design.md` | 8 "How a note arrives" | "Every arrival has a banner" becomes "In a normal run every arrival before Act 3 has a banner; in Act 3 a badge" |
| `docs/game-design.md` | 5 Letter content rules, 6 | `Need one more.` is the target copy; say the code currently has `!` |
| `docs/game-design.md` | 18 | Remove "Notes empty-state list". Add the new cut order above |
| `docs/design-v7-desktop.md` | 3 `LAYOUT` | Notes `h: 44`, Chat `h: 30`; small-screen threshold 1100 px |
| `docs/design-v7-desktop.md` | 4.1 | Remove `held` and `page` mirror; add `Banner.page?`, `ChatLine.file?`, `ChatFrom 'K.'`; `resetForShift` and `resetAll` called by the bridge |
| `docs/design-v7-desktop.md` | 4.3, 7.2 | One bridge file owned by C: note delivery, window open at sign-in, reset on retry and newShift. `notesDue` excludes nd06. N5 becomes "nothing due" |
| `docs/design-v7-desktop.md` | 7.3 | Fix the author-code content test (N1). Add: nd04 clock trigger at least 10 game minutes before 03:50 |
| `docs/design-v7-desktop.md` | 8 | Add Dock and Browser rules for `?press=1` (B4) |
| `docs/design-v7-desktop.md` | 10 | Add risks: covered-window focus (S7), banner density in Act 3 (S2), double count of reopen (N8) |
| `docs/design-v7-desktop.md` | 11.1 to 11.5 | Move T06 into the contract. Fix hours: A 6, B 6.75, C 5.5. Critical path about 11 h. Add owners (S8) |
| `docs/plan.md` | Ownership, Tasks, totals | Same owner changes. Totals: about 26 h of tasks, wall about 11 h. T11 2.5 h, I01 2.5 h, T13 2.5 h. K01 after freeze. Add the 12/3 00:00 checkpoint |
| `docs/plan.md` | T03 | Add the `Need one more.` fix and the Canal Row line with R2 kept |
| `HANDOFF.md` | Not done 1 | Record the Q2 change (pre-apply cuts 1 to 4, checkpoint 12/3 00:00) |
