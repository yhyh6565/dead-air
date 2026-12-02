# Design: desktop-shell

## Files (`src/shell/`)
- `Desktop.tsx`: the root `<div className="desktop" data-desktop data-era data-glitch>`. Starts `startTicker()` and `useNoise()`, opens Mail for the first screen and the Browser for the staff portal and after the ending silence, holds the skip link, the era crush filter, `MenuBar`, `Wallpaper`, `Dock`, `WindowLayer`, `BannerHost`, `SoundPrompt`.
- `MenuBar.tsx`: logo, system name, top window name, labels, mic meter, ON AIR, listeners, sound toggle, desk code, `MenuClock` (prelude clock before sign-in, `menuClockMin` after).
- `Dock.tsx`: `DOCK_ORDER`, `dockEnabled(id, phase)`, roving tabindex, badges (Mail: unread, Chat: lines since the window was last open, Files: unseen Downloads, Trash: full or empty), icons from `icons.tsx`.
- `WindowFrame.tsx`: one frame per window id. Reads `LAYOUT` (`pre` before sign-in, `shift` on the desk), `coveredWindows` for `inert`, raises on press and focus-capture, Escape closes, "Not now." from `useDesktop.refused`, small-screen rule (`useSmallScreen`, `smallScreenWindow`).
- `WindowLayer.tsx`: holds the frames, the F6 ring, the small-screen note. `focusFrame(id)` moves focus to a frame after render.
- `BannerHost.tsx`: shows `banners[0]`; timer 6 s or 10 s; waits on `useGame.locked`; press handler.
- `Wallpaper.tsx`: one element; the era 3 window is inline SVG.
- `useEraBreak.ts`: true for `ERA_GLITCH_MS` after the era falls; never under reduced motion.
- `layout.ts`: `WindowId`, `Rect`, `LAYOUT`, `SMALL_SCREEN_PX`, `coveredWindows`.
- `labels.ts`: interface words (`SHELL`, `APP_NAME`, `FOLDER_NAME`, `PAGE_NAME`). In-world text stays in `src/data/`.
- `era.css`: era tokens on `.desktop[data-era]` and the surfaces for menu bar, Dock, wallpaper, frames, banners. `shell.css`: layout.

## State
- `useDesktop` (`src/state/desktop.ts`): `open`, `z` (back to front, always a permutation of `open`), `refused`, `folder`, `page`, `noteOpen`, `notes`, `handoff`, `banners`.
- `openWindow(id)` is allowed for Mail and Browser in every phase and for all windows only while `phase === 'desk'`.
- `closeWindow(id, era)` refuses Desk and Chat at era 2+. Closing Notes while R.'s file is shown counts one close of R.'s file.
- `pushBanner` drops non-Directory banners from Act 3 and holds at most three.
- `desktopBridge.ts` is the only file that watches both stores: sign-in opens Desk and Chat, delivers R.'s file after 1.2 s, sets the Browser page from the phase, resets on retry and new shift, delivers due notes, closes everything but the Browser at an ending.

## Layout (percent of the stage: x, y, w, h)
| Window | Before sign-in | During the shift |
|---|---|---|
| Desk | 3, 4, 61, 88 | 3, 4, 61, 88 |
| Chat | 66, 4, 31, 44 | 66, 4, 31, 44 |
| Notes | 64, 50, 33, 42 | 64, 50, 33, 42 |
| Mail | 20, 5, 60, 84 | 58, 40, 38, 50 |
| Files | 58, 46, 38, 44 | 58, 46, 38, 44 |
| Browser | 8, 4, 84, 88 | 8, 4, 84, 88 |

## Era
Tokens (`--color-*`, `--shell-*`) change on `.desktop[data-era]`; classes read tokens only. Dock era 2 shows the labels as a numbered text row (`data-n`). Dock era 3 sets `opacity: 0` on Mail and Browser and restores it on hover and focus. Era 3 crushes some labels with the `era-crush` SVG filter.

## Flood and noise
The flood clones `[data-desktop]`, drops the banner layer, and fills text nodes up to `FLOOD_NODE_CAP` (2,500). `useNoise` writes `--noise` in steps of 0.1; the loud shake targets `.window-layer`; echo lights `.menubar__onair`.

## Tests
`tests/shell/{dock,windows,banner,menubar,judge}.test.tsx`, `tests/shell/eraCss.ts` and `helpers.tsx`, `tests/desk/era.test.tsx`, `tests/a11y/a11y.test.tsx` (axe in every era), `tests/effects/floodNodes.test.tsx`, `tests/state/{desktop,desktopBridge,format,ticker}.test.ts`.
