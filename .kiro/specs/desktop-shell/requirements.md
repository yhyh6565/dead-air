# Spec: desktop-shell (menu bar, Dock, windows, banners, era) -- requirements (EARS)

Source: docs/game-design.md v7, sections 3, 9, 10, 15, 16.

## Root
R1. The system shall render the whole game inside one desktop root (`[data-desktop]`) with a menu bar, a wallpaper, a Dock, a layer of windows and a layer for banners.
R2. The system shall name itself "Night Signal Workstation" and show "Night Signal" in the menu bar. It shall use its own logo and icons (CSS and inline SVG), system fonts, and no image, audio or font files.
R3. When the page loads without parameters, the system shall open the Mail window alone, with the offer email.
R4. The system shall run one clock loop (`startTicker`) for the shift. A second caller shall not start a second loop.

## Menu bar
R5. The menu bar shall show the logo, "Night Signal", the name of the window on top (or "Desktop"), the labels File, View and Help (not interactive), the sound toggle (a speaker icon button, crossed when off, accessible name "Sound on" or "Sound off", with a title tooltip) and the clock. The menu bar shall hold only the computer's own things.
R6. The menu bar shall not show the ON AIR light, the listener count, the desk-mic meter or the desk code. These are station state and live in the Desk window header (desk R1).
R7. The menu clock shall be the computer's own clock (prelude clock before sign-in, then the shift-based menu clock; 04:45 at every ending). It may disagree with the Desk's "Shift" clock.
R8. Before sign-in the clock shall show the workstation time, 00:52 at load, one minute per 20 s, never past 00:59.
R9. After sign-in the menu clock shall equal the shift clock at exposure 0 and 1, run 7 minutes ahead at exposure 2 (never past 04:45), and read 04:45 from exposure 3. The shift clock shall always be shown in the Desk window header. At an ending the menu clock shall read 04:45.

## Dock
R10. The Dock shall hold, in this order and in every era: Mail, Browser, Desk, Chat, Notes, a divider, Files, Trash. It shall be a toolbar: arrow keys, Home and End move between items, one item is in the tab order, Enter or Space opens the window and moves focus into it.
R11. Before sign-in the Desk, Chat, Notes, Files and Trash items shall be dimmed (`aria-disabled`) and shall not open. Mail and Browser shall open.
R12. A Dock item shall show a dot while its window is open. Mail shall show a badge for unread mail, Chat for the total of unread lines over all its rooms (the open room counts as read), Files for new files in Downloads. Trash shall report full or empty.
R13. Trash shall open the Files window on the Trash folder. Files shall open it on Downloads.

## Windows
R14. The system shall give each window a fixed place from `LAYOUT` (percent of the stage). Windows shall not be dragged or resized.
R15. A window shall have a title bar with the app name and the file or page it shows, and three round buttons. Only Close shall be a button; the other two shall be decoration with `aria-hidden`.
R16. Pressing a window, or giving it keyboard focus, shall bring it to the front.
R17. A window fully covered by a window above it shall be `inert`.
R18. The window DOM order shall be desk, chat, notes, mail, files, browser, browser2 in every state. Stacking shall use `z-index` only.
R19. Before sign-in only Mail and Browser shall open. At sign-in the system shall close Mail and Browser and open Desk and Chat with Desk in front. At an ending the system shall close every window except the Browser after 2.5 s.
R20. Close on the Desk shall never close it. From the 1986 era Close on Chat shall also refuse. A refusal shall show "Not now." in the title bar for 1.5 s and announce it politely.
R21. Escape shall close the focused window except the Desk and return focus to its Dock item. F6 and Shift+F6 shall move focus between open windows.
R22. A "Skip to Desk" link shall be the first control (or "Skip to windows" before sign-in).
R23. Where the viewport is under 1100 px wide, the system shall show one window at full size (the Desk, else the top window), a "best on a desktop" note, and no other window.

## Banners
R24. A banner shall show at most one at a time at the top right: the app name, an optional sender, one line of text. It shall stay 6 s (10 s under reduced motion), or until pressed, and shall never take keyboard focus.
R25. Pressing a banner shall bring its window forward, with its folder or page, or open its note in Notes. A Chat banner for a file shall open Chat on that room (R. or K.). If R.'s file is on screen in Notes, a banner for another note shall point to Files instead.
R26. While the screen is locked by a flood, a new banner shall wait. The banner layer shall be a polite live region.
R27. From Act 3 on, only Directory banners shall show; notes and file moves shall give a badge only. The queue shall hold at most three banners.
R28. When Dana or Theo is deactivated, a Directory banner "PR-02 is no longer active." or "EN-01 is no longer active." shall show and open the Team page on press.

## Era decay
R29. The root shall carry `data-era` from exposure: 0 = 2026, 1 = 1998, 2 = 1986, 3 and 4 = 1974. The era shall never move forward within a shift.
R30. The menu bar, Dock, wallpaper and window frames shall all change with the era:

| Era | Menu bar | Dock | Wallpaper | Window frames |
|---|---|---|---|---|
| 2026 | Frosted, rounded | Floating, rounded | Night scene: town, hill, radio tower, one lit window (4B), clean gradients | Rounded, soft shadow, round buttons |
| 1998 | Grey bevel | Flat strip along the bottom | Same scene, few colours, ordered dither | Square bevels, square buttons |
| 1986 | Amber text line | Text row `1 Mail  2 Browser ...` | Same scene as amber outlines on black | Dashed boxes, `[x]` for Close |
| 1974 | Red, broken | Mail and Browser hidden until hover or focus | Same scene in red with torn bands; 4B up close with a cat and a person | Torn bands |

R30a. The wallpaper shall be one inline SVG from a fixed seed (same output every render), with no image files, `aria-hidden`. The tower light blinks about every 2.4 s and a few stars twinkle; under reduced motion neither animates. Exactly one window is lit in 2026, 1998 and 1986.
R31. Each fall to a later era shall play a break. The falls to 1998 and 1986 are the 650 ms red bands; the fall to 1974 is a hard cut to black for 400 ms. Where the user prefers reduced motion, the era shall swap with no break.
R31a. While the tab is hidden during the shift, the document title shall read "Studio B - still on air" and shall return to "Night Signal FM" with the tab. After 20 s or more hidden, one Directory banner from "ND-06 (deactivated)" shall read "Desk idle mm:ss. Nobody signed out." It changes no game state and asks for no permission.
R31b. When the Address row is confirmed on the staff portal, the lit 4B window in the wallpaper shall go dark for 1.5 s and come back, once per shift and nothing else. Reduced motion keeps it, with no fade.
R32. Blur (`backdrop-filter`) shall be used only on the menu bar and Dock in the 2026 era.
R33. Text and clocks shall keep at least 4.5:1 contrast in every era, in every window.

## Motion that decays with the era
R35. A window shall open and close with its era's motion: 2026 grows from its Dock icon (200 ms) and shrinks back (150 ms); 1998 pops in with one 120 ms outline flash and closes at once; 1986 is drawn top to bottom in steps (300 ms) and wiped up on close; 1974 opens 250 ms late, torn, and tears out on close.
R36. While a window closes with motion, the system shall keep it mounted, `inert` and `aria-hidden` until the motion ends, then remove it. Focus shall move to its Dock icon at once, and Escape, F6 and the "Not now." answers shall behave as without motion.
R37. A Dock press shall give: 2026 one 6 px bounce; 1998 a pressed look; 1986 one label blink; 1974 nothing, except that every 5th press of Mail, Browser, Notes, Files or Trash shall do nothing. A press of Desk or Chat, and any press while a flood locks the screen, shall never be ignored and shall not count.
R38. A Browser page change shall show: 2026 a loading bar (400 ms); 1998 a wait cursor (400 ms); 1986 a line-by-line print (400 ms); 1974 a half-broken page (300 ms). A page shown for the first time shall not animate.
R39. Where the user prefers reduced motion, every window shall open and close at once, and no bounce, flash, delay, page effect or ignored press shall occur.
R40. The Desk and its input shall never be delayed by motion.

## Scene B
R41. When exposure rises to 3 during play after sign-in, the system shall open a second Browser window once per shift, with no banner. It shall not open on a `?act` or `?press` jump, or before sign-in, and shall not come back in that shift after it is closed.
R42. The second Browser shall be titled "Browser - Staff portal", show `staff.nightsignal.fm`, and show the person's confirmed details read only, ending with "Last confirmed 04:45." It shall sit right of the Desk window and never cover the open letter or the Reject and Approve buttons; its last line shall show without scrolling at 1366x768 and 1440x900.
R43. The second Browser shall take keyboard focus once when it opens, unless a text field has focus. F6 shall reach it and Escape shall close it. It shall open at once under reduced motion.
R44. While both Browser windows are open, the Browser Dock item shall show two running dots.

## Sound sheet
R34. The first time the desk opens in Act 1, a sheet under the menu bar shall offer "Turn sound on" and "Keep it quiet" and shall not be asked again (localStorage `deadair.sound`). On `?press=1` the sheet shall not show and nothing shall be stored; sound stays in the menu bar.

## Judge paths
R35. `?press=1` shall land on Desk and Chat only, Desk in front and holding keyboard focus (taken once, never again), the Dock fully lit, with the R. banner after 1.2 s. `?act=N&exposure=N` shall do the same with the era from the exposure; notes already due shall be present with badges and no banner.
R36. During the shift the Browser shall open on the station home page and the offer email's portal line shall be plain text.

## Endings and keyboard
R45. After Approve or Reject drops the open letter, keyboard focus shall move to the next inbox row, or to the letter view if the inbox is empty. A refused action shall leave focus where it is.
R46. At the Missing ending, "ND-08 sign in" shall be pinned to the bottom of the Browser window, in view without scrolling, and shall take keyboard focus when the Team page appears. The Team row of this desk shall hold one status only: On shift during the shift, Missing at the Missing ending.
