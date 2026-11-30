# Build plan (2026-11-30 -> 2026-12-04)

**Status (2026-11-30, end of session):** T01-T25 done and deployed (PRs #1-#5), plus review 1 fixes. Open: T26 review 2, sound check by ear, freeze, Day 5 (T27 check, T28 video, T29 write-up, T30 submit). See HANDOFF.md.

Deadline: 2026-12-04 14:00 PT = 2026-12-05 07:00 KST. Target: submit 2026-12-04 by 20:00 KST.
Source of truth: docs/game-design.md (v5) and .kiro/specs/. Task ids below point to spec tasks (`spec#n`).

## Agents (.kiro/agents/)
| Agent | Owns | Specs |
|---|---|---|
| state-engineer | src/state/, src/data/timings.ts, tests/, scripts/ | game-state |
| ui-builder | src/public/, src/desk/, src/ui/, src/App.tsx | public-site, desk, endings |
| effects-audio | src/effects/, src/audio/, useNoise | text-effects, audio |
| copywriter | src/data/ (except timings.ts) | content rules in desk, endings |
| qa-player | read-only; plays in the browser | all |
| game-director | read-only review; keeps docs in sync | all |

Rule: two agents never write the same folder at the same time.

## Day 1 -- Mon 11/30: foundations
| Id | Task | Owner | Needs | Done when |
|---|---|---|---|---|
| T01 | Scaffold Vite + React + TS + Vitest + fast-check + Zustand | state-engineer | -- | `npm test` and `npm run build` pass (game-state#1) |
| T02 | Design tokens: type scale, spacing, colors, focus ring | ui-builder | T01 | tokens.css; one sample page screenshot |
| T03 | Rules + property tests P1-P9 | state-engineer | T01 | game-state#2-8 pass |
| T04 | usePointerVars, useReducedMotion, RevealLine | effects-audio | T01 | text-effects#1-3 pass |
| T05 | Data types; persona; handoff doc; Act 1 letters (5); staff logs | copywriter | T01 | content lint passes |
| T06 | Extend content lint to desk R12-R16 and banned words | state-engineer | T05 | lint catches a planted bad letter |

## Day 2 -- Tue 12/1: one full playthrough (milestone M1)
| Id | Task | Owner | Needs | Done when |
|---|---|---|---|---|
| T07 | Public Home, HR portal, Sign-in, URL params | ui-builder | T02, T05 | public-site#1-7 |
| T08 | Desk layout, TopBar, LetterView, Slot, Act 1 inbox | ui-builder | T03, T04 | desk#1-4 |
| T09 | Store wiring, one rAF loop, checkpoint | state-engineer | T03 | game-state#9-10 |
| T10 | On-air inbox (auto-scroll, handled edge, reduced motion) | ui-builder | T08, T09 | desk#5-6 |
| T11 | Thin Acts 2-4 letters (about 12) + 4B letter | copywriter | T05 | lint passes |
| T12 | Act 4 screen + 3 endings, plain | ui-builder | T10 | desk#14, endings#2-4 |
| T13 | Deploy the playable build (Pages is already set up) | state-engineer | T12 | URL opens in a private window |
| M1 | qa-player: Act 0 -> each ending, sound off | qa-player | T13 | 3 endings reached, no stuck state |

## Day 3 -- Wed 12/2: depth
| Id | Task | Owner | Needs | Done when |
|---|---|---|---|---|
| T14 | Noise hook, VU (green/amber/red), BreakText | effects-audio | M1 | desk#13, text-effects#4 |
| T15 | Ladder insertion, exposure-5 path, "Thank you for reading me" | ui-builder + state-engineer | M1 | desk#11, game-state R13 |
| T16 | Chat script player, Act 3 name question | ui-builder | M1 | desk#9-10 |
| T17 | Handoff comments on hover/focus, Staff tab | ui-builder | M1 | desk#7-8 |
| T18 | Full Acts 2-3 letters (about 40), duplicate, 03:00-03:33 mix | copywriter | T06 | lint passes |
| T19 | Audio engine: bed, chime, dead air, toggle | effects-audio | T14 | audio#1-6 |
| T20 | Review pass 1 | game-director | T14-T19 | fix list, each one line |

## Day 4 -- Thu 12/3: tune and polish (feature freeze 18:00)
| Id | Task | Owner | Needs | Done when |
|---|---|---|---|---|
| T21 | Fixes from T20 | owners per item | T20 | list closed |
| T22 | Tuning: 3 qa runs (careful, rushing, reduced motion); adjust timings.ts | qa-player + state-engineer | T21 | careful wins, rushing loses, ~10 min |
| T23 | Archive transcripts, ending details, public site copy | copywriter + ui-builder | T21 | endings#1, #7 |
| T24 | Accessibility: keyboard, contrast, reduced motion, narrow screen | ui-builder | T21 | public-site#8, Playwright checks |
| T25 | Performance: 60 fps on desk while on air | effects-audio | T21 | no long frames in a 30 s trace |
| T26 | Review pass 2 + freeze | game-director | T22-T25 | pass |

## Day 5 -- Fri 12/4: ship
| Id | Task | Owner | Needs | Done when |
|---|---|---|---|---|
| T27 | Repo public, final deploy, check URL and `?press=1` in a private window | user approves, then state-engineer | T26, user decision D2 | judge path works |
| T28 | Demo video < 3 min (5 shots in game-design.md) | user records; game-director writes the shot list | T27 | uploaded |
| T29 | Devpost write-up from docs/kiro-notes.md | user + assistant | T27 | draft reviewed |
| T30 | Submit | user | T28, T29 | by 20:00 KST |

## Critical path
T01 -> T03 -> T08 -> T10 -> T12 -> T13 -> M1 -> T14/T18 -> T20 -> T22 -> T26 -> T27 -> T30

## Cut order if late (from game-design.md)
1. Listener map  2. Vic DMs  3. Retry comment from ND-07  4. Chat name question  5. Slot pull-back  6. Extra former-staff letters  7. Speech

## Decisions (user)
- D1 (2026-11-30): deploy on GitHub Pages. Done: workflow on push to `main`.
- D2 (2026-11-30): repo made public. Done. T27 is now only the final deploy check.
