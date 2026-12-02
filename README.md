# Dead Air

A short browser horror game for Kiroween 2026 (Costume Contest).

Your first night as the letter screener for a late-night radio show. You decide which listener letters go on air. Some senders are not people. The host is not a person either. And the letters slowly start describing you.

**Play:** https://yhyh6565.github.io/dead-air/

- About 10 minutes. English. Desktop browser with a mouse.
- Sound is optional: the desk asks once when you sign in. Headphones help.
- Everything runs in your browser. Nothing you type leaves it. No account, no server.
- Judges: add `?press=1` to the URL to skip onboarding and start at the desk: https://yhyh6565.github.io/dead-air/?press=1
- Jump to a later part: `?press=1&act=2` (on air), `act=3`, `act=4` (sign-off).

## Run it locally
Needs Node 24 (see `.nvmrc`).

```sh
git clone https://github.com/yhyh6565/dead-air.git
cd dead-air
npm ci
npm run dev      # open the URL Vite prints, then /dead-air/
npm test         # 206 tests (Vitest + fast-check)
npm run build    # static site in dist/
```

## Built with Kiro
- Design: `docs/game-design.md`
- Steering: `.kiro/steering/`
- Specs: `.kiro/specs/`
- Hooks: `.kiro/hooks/`
- Custom agents: `.kiro/agents/`
- MCP (Playwright): `.kiro/settings/mcp.json`
- Build notes: `docs/kiro-notes.md`
- Plan: `docs/plan.md`

## Code and assets
- All code, text and visuals were written for this project, starting 2026-11-30. No pre-existing code or templates.
- Open source libraries from npm: React, Zustand, Vite, TypeScript, Vitest, fast-check, Testing Library, jsdom (see `package.json`).
- No audio files, images or web fonts. Sound is made live with the Web Audio API. Graphics are CSS and inline SVG. Fonts are the ones already on your computer.

## License
MIT. See `LICENSE`.
