# Structure

```
dead-air/
  .kiro/steering/   product.md tech.md structure.md copy.md
  .kiro/specs/      public-site, game-state, desk, text-effects, audio, endings
  .kiro/hooks/      content lint, reduced-motion check, test on save, notes reminder
  .kiro/agents/     copywriter, qa-player
  docs/             game-design.md (design source), kiro-notes.md
  scripts/          lint-content.mjs
  src/
    data/           persona.ts, letters.ts, ladder.ts, handoff.ts, chat.ts, staff.ts, endings.ts, timings.ts
    state/          rules.ts (pure), store.ts (Zustand), clock.ts
    effects/        RevealLine, BreakText, Spotlight
    audio/          engine.ts
    public/         Home, Archive, SendLetter, HrPortal, SignIn
    desk/           Desk, Inbox, LetterView, Slot, Chat, HandoffDoc, StaffTab, TopBar (ON AIR, VU, clock, listeners)
    endings/        EndingScreen (Missing, Home, Dead Air)
    ui/             tokens.css, shared primitives
  tests/            *.test.ts, *.property.test.ts
```

Naming: components PascalCase; logic files camelCase.
Ids: letters `A<act>-<slug>` (e.g. `A2-weather`), ladder `L<0-5>`, chat `C<act>-<slug>`, rules `R1`..`R9`.
Design tokens (color, type scale, spacing scale) live in `src/ui/tokens.css`. Use only tokens.
