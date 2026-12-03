# Design: desktop-shell

## Files (`src/shell/`)
- `Desktop.tsx`: the root `<div className="desktop" data-desktop data-era data-glitch>`. Starts `startTicker()` and `useNoise()`, opens Mail for the first screen and the Browser for the staff portal and after the ending silence, holds the skip link, the era crush filter, `MenuBar`, `Wallpaper`, `Dock`, `WindowLayer`, `BannerHost`, `SoundPrompt`.
- `MenuBar.tsx`: logo, system name, top window name, labels, sound toggle (`SoundToggle inline`, a speaker SVG), `MenuClock` (prelude clock before sign-in, `menuClockMin` after).
- `Dock.tsx`: `DOCK_ORDER`, `dockEnabled(id, phase)`, roving tabindex, badges (Mail: unread, Chat: unread lines over all rooms, from `useRoomCounts` and `chatRead`, Files: unseen Downloads, Trash: full or empty), icons from `icons.tsx`.
- `WindowFrame.tsx`: one frame per window id. Reads `LAYOUT` (`pre` before sign-in, `shift` on the desk), `coveredWindows` for `inert`, raises on press and focus-capture, Escape closes, "Not now." from `useDesktop.refused`, small-screen rule (`useSmallScreen`, `smallScreenWindow`).
- `WindowLayer.tsx`: holds the frames, the F6 ring, the small-screen note. `focusFrame(id)` moves focus to a frame after render.
- `BannerHost.tsx`: shows `banners[0]`; timer 6 s or 10 s; waits on `useGame.locked`; press handler.
- `Wallpaper.tsx`, `wallpaperScene.ts`, `wallpaper.css`: one inline SVG per era from seeded path data (value noise, seeded stars, no dependency): 2026 gradients, 1998 Bayer dither with snapped points, 1986 amber outlines with seeded wobble, 1974 red with torn bands and the 4B window group scaled up. Opacity-only animation, off under reduced motion.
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

## Motion and scene B
- `motion.ts`: durations per era (`WINDOW_MOTION`, `PRESS_MS`, `PAGE_MS`), `ignoredPress()` (every 5th eligible press, module counter), `canBeIgnored`. `motion.css`: keyframes per era, loaded after `era.css`.
- `WindowFrame.tsx`: `data-motion` is `open` or `close`; a closed window stays mounted as `close` (inert, `aria-hidden`) until the era's close time passes; era 1 and reduced motion skip it. It writes `--mo-open`, `--mo-delay`, `--mo-close`, sets the era 0 transform origin from the Dock icon, and sets `data-jitter` in era 3.
- `Dock.tsx`: `data-press` for eras 0 to 2; era 3 drops every 5th eligible press; `data-count` on the Browser item when `browser` and `browser2` are both open.
- `BrowserApp.tsx`: `data-changing` after a page change. `DetailsPage.tsx`: the read-only page of the second Browser.
- `desktopBridge.ts`: opens `browser2` once per shift on a rise of exposure to 3 in the desk phase. `Desktop.tsx` focuses it once unless a text field has focus.
- `layout.ts`: `browser2` rect x 66, y 6, w 31, h 86 in both layouts, right of the Desk window.
- Endings and focus: The Desk header shows ON AIR unlit, no listener count and no mic meter at an ending; the menu clock reads 04:45. `Desktop.tsx` (`useFocusDeskOnce`) focuses the Desk frame once on entering the desk. `LetterView.settleFocus` moves focus to the next inbox row (else the letter view) after Approve or Reject drops it to the page. `EndingScreen` pins "ND-08 sign in" in `.end-footer` (sticky) and focuses it. `TeamPage` renders one status for this desk. `.browser` fills the window body (`position: absolute; inset: 0`) so the page scrolls inside the Browser, not the window.

## Flood and noise
The flood clones `[data-desktop]`, drops the banner layer, and fills text nodes up to `FLOOD_NODE_CAP` (2,500). `useNoise` writes `--noise` in steps of 0.1; the loud shake targets `.window-layer`; echo lights `.desk-onair` and the VU in the Desk header.

## Tests
`tests/shell/{dock,windows,banner,menubar,judge,motion,sceneB,qafixes}.test.tsx`, `tests/shell/eraCss.ts` and `helpers.tsx`, `tests/desk/era.test.tsx`, `tests/a11y/a11y.test.tsx` (axe in every era), `tests/effects/floodNodes.test.tsx`, `tests/state/{desktop,desktopBridge,format,ticker}.test.ts`.
