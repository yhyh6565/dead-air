# Design: text-effects

Components in `src/effects/`:
- `RevealLine`: two stacked layers (surface, hidden). The hidden layer is clipped by a `radial-gradient` mask at `--mx`, `--my` (small spotlight). Focus shows the hidden layer fully. Used in letters, notes, M.'s mail. R.'s page comments use a focusable rule in `HandoffDoc`.
- `BreakText`: letters as `<span>`s made once; each gets a small offset and blur from `--noise` and its own index (CSS calc). Used on the letter body. `BREAK_MAX_LETTERS` = 200.
- `flood.ts`: `captureDesk()` clones `[data-desktop]` with scroll positions and removes `[data-banner-layer]`; `playFlood()` fills text nodes by `floodString`, capped at `FLOOD_NODE_CAP` (2,500).
- `useNoise()`: mounted once in `Desktop`. Samples pointer, clicks, scroll and keys, writes `--noise` and `html[data-vu]` (green, amber, red), records clicks and keys during a red spell and replays them 7 s later through `html[data-echo]` and a `deadair:echo` event.

Shared:
- `usePointerVars(ref)`: sets `--mx`, `--my` on the element in a rAF; no state.
- `useReducedMotion()`: reads the media query once and on change.
- Ids come from data; the component never holds content.

Styles (`effects.css`): `html[data-vu='red']` shakes `.window-layer` and flickers `.menubar__onair`; `html[data-echo='on']` lights `.menubar__onair`.

Tests: `tests/effects/{effects,noise,echo,flood,floodNodes}.test.tsx`.
