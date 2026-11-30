# Design: text-effects

Components in `src/effects/` (re-implemented, not copied):
- `RevealLine`: two stacked layers (surface, hidden). The hidden layer is clipped by a `radial-gradient` mask at `--mx`, `--my` (x-ray feel). Focus shows the hidden layer fully. Used in letters and handoff comments.
- `BreakText`: letters as `<span>`s made once; each gets a small offset and blur from `--noise` and its own index (CSS calc). Used on the letter body.
- `Spotlight` (optional): dims a block except near the cursor. Used once on the public archive's last lines.

Shared:
- `usePointerVars(ref)`: sets `--mx`, `--my` on the element in a rAF; no state.
- `useReducedMotion()`: reads the media query once and on change.
- Ids come from data; the component never holds content.
