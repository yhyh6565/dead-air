# Structure

```
dead-air/
  .kiro/steering/   product.md tech.md structure.md copy.md
  .kiro/specs/      desktop-shell, apps, public-site, predecessor-notes, desk, game-state, text-effects, audio, endings
  .kiro/hooks/      content lint, reduced-motion check, test on save, notes reminder
  .kiro/agents/     copywriter, qa-player, state-engineer, ui-builder, effects-audio, game-director, and review agents
  docs/             game-design.md (design source, v7), design-v7-desktop.md, plan.md, kiro-notes.md, v7-briefs/
  scripts/          lint-content.mjs
  src/
    main.tsx App.tsx       mounts the desktop; App lists the six windows in fixed order
    shell/          Desktop, MenuBar, Dock, WindowFrame, WindowLayer, BannerHost, Wallpaper, icons, useEraBreak, layout.ts, labels.ts, era.css, shell.css
    apps/           MailApp, BrowserApp, FilesApp, NotesApp, TeamPage, apps.css
    public/         pages.tsx (Home, Archive, Send a letter, staff portal, Sign-in pages inside the Browser)
    desk/           Desk, Inbox, LetterView, Slot, Chat, HandoffDoc, SoundPrompt, labels.ts, desk.css, era.css
    endings/        EndingScreen (Missing, Home, Dead Air pages inside the Browser)
    effects/        RevealLine, BreakText, useNoise, usePointerVars, useReducedMotion, flood.ts
    audio/          engine.ts, SoundToggle, useAudioBridge
    state/          rules.ts (pure), store.ts (useGame), desktop.ts (useDesktop), desktopBridge.ts, notes.ts (pure), format.ts, ticker.ts, era.ts, chatFeed.ts, ladder.ts, schedule.ts, persist.ts, url.ts, types.ts, desktopTypes.ts
    data/           persona, letters, ladder, handoff, notes, staff, chat, contamination, offer, site, endings, timings, types, lookup, fill
    ui/             tokens.css, base.css, Wordmark, NightWindow, TokenPreview
  tests/            one folder per area: a11y apps audio content desk effects endings public shell sim state; *.test.ts(x), *.property.test.ts
```

Naming: components PascalCase; logic files camelCase.
Ids: letters `A<act>-<slug>` (e.g. `A2-weather`), ladder `L<0-5>`, chat `C<act>-<slug>`, rules `R1`..`R9`, notes `nd01`..`nd07`, windows `desk chat notes mail files browser`, Dock items those plus `trash`.
Design tokens (color, type scale, spacing scale) live in `src/ui/tokens.css`. Use only tokens. Era tokens and shell surfaces live in `src/shell/era.css`.
Each folder has one owner when agents work in parallel: shell (`shell`, `effects`, `audio`, `ui` css), apps (`apps`, `desk`, `public`, `endings`), state and content (`state`, `data`, `scripts`).
