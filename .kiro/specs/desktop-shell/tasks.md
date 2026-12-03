# Tasks: desktop-shell

- [x] 1. Desktop root with era attributes, shared ticker, skip link, era break hook, wallpaper (seeded night scene per era, `tests/shell/wallpaper.test.tsx`). Test: `tests/shell/judge.test.tsx`, `tests/desk/era.test.tsx`; four eras change tokens on the root.
- [x] 2. Menu bar: logo, system name, top window, labels, mic meter, ON AIR, listeners, sound toggle, desk code, clock with prelude and two-clock rule. Test: `tests/shell/menubar.test.tsx`; `tests/state/format.test.ts` (menu clock properties).
- [x] 3. Dock: seven items, dimmed before sign-in, roving tabindex, badges, dots, Trash opens the Trash folder. Test: `tests/shell/dock.test.tsx`.
- [x] 4. Window frame and layer: fixed layouts, round buttons (Close real, two decoration), raise on press and focus, covered windows inert, Escape, F6, "Not now.", small-screen rule. Test: `tests/shell/windows.test.tsx`, `tests/state/desktop.test.ts`.
- [x] 5. Banner host: one at a time, 6 s and 10 s, no focus, waits while locked, press behaviour. Test: `tests/shell/banner.test.tsx`.
- [x] 6. Sound sheet at the first desk sign-in; never on `?press=1` (nothing stored). Test: `tests/audio/audio.test.tsx`, `tests/shell/v7fixes.test.tsx`.
- [x] 7. Era surfaces for menu bar, Dock (strip, text row, hidden items), wallpaper, frames. Test: `tests/desk/era.test.tsx`, `tests/a11y/a11y.test.tsx` (contrast in every era, axe).
- [x] 8. Flood clones the desktop root and skips the banner layer; node cap. Test: `tests/effects/flood.test.tsx`, `tests/effects/floodNodes.test.tsx`.
- [x] 9. Bridge: sign-in opens Desk and Chat, delivers R.'s file once, page from phase, retry and new-shift resets, ending closes windows. Test: `tests/state/desktopBridge.test.ts`.
- [x] 10. Judge paths `?press=1`, `?act=N&exposure=N`. Test: `tests/shell/judge.test.tsx`, `tests/state/url.test.ts`.
- [x] 12. Motion that decays with the era: window open and close (closing state), focus, Dock press with the every-5th ignored press in era 3, Browser page change; reduced motion turns all of it off. Test: `tests/shell/motion.test.tsx`.
- [x] 13. Scene B: a second Browser opens once per shift when exposure rises to 3 during play; read-only confirmed details ending "Last confirmed 04:45."; two Dock dots. Test: `tests/shell/sceneB.test.tsx`.
- [x] 11. Directory banner when Dana or Theo is deactivated (R28): the bridge pushes it once per colleague when the burst has ended (`burstGone`). Test: `tests/shell/v7fixes.test.tsx`.
- [x] 14. QA fixes: scene B out of the letter's way; Missing ending button pinned and focused; focus after Approve and Reject; Desk focus on `?press=1`; menu bar quiet at an ending; one Team status. Test: `tests/shell/qafixes.test.tsx`.
