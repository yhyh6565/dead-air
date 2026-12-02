# Proposal: frame the whole game as a desktop computer ("Relay OS")

Status: proposal only. No game file is changed by this PR. Written 2026-12-02. Deadline 2026-12-04 14:00 PT.
Mockup (outside the repo, not committed): `/Users/yeonhee/.kiro/crew/workspace/.era-shots/desktop-mockup.html` and `desktop-mockup-0.png`.

## 1. The idea in one paragraph

Today the game is a web page that turns into a desk app. The proposal: the whole 10 minutes happens on one computer, the night-desk workstation of Night Signal FM. The player never "visits" anything. They sit at a desktop that is already on. The offer email is the first window, the station site and HR portal are a browser window, the desk app is the main window, chat and R.'s notes are small windows. The menu bar clock, the Dock and the wallpaper are the same instruments the player has been reading from minute one, so when era decay moves the look back to 1998, 1986 and 1974, the whole machine is visibly being replaced, not just one app.

Why it fits the game: the horror is "something is using your tools." A desktop is the most personal tool a person owns. A Downloads folder, a notification from a deactivated user, a clock that disagrees with the shift clock: these are quiet, believable, and need no new rules. It also gives the demo video a stronger first frame than a web page.

## 2. Hard constraint: do not copy Apple

The Devpost checklist requires the video to be free of trademarks we have no rights to. So we do **not** use Apple's logo, Finder/Safari/Notes/Mail icons, SF Pro, the exact Dock icons, or the name "macOS". Using the layout conventions (a top bar with a clock, a bottom row of app icons, windows with three buttons at the top left) is fine, because those are general desktop conventions. Everything must be ours:

- Name: **Relay OS** (the station's internal workstation system, "Relay OS 26"). Do one quick web search for the name before submitting. If it clashes, use "Night OS".
- Logo: a ring with a red dot (same as the station mark in the top bar today).
- Icons: inline SVG or CSS only, own shapes, own colours (the mockup has six).
- Fonts: system fonts only, exactly as `tech.md` already requires. No font or image files.
- Window buttons: three plain grey circles at era 0 (no red/yellow/green, which is Apple's trade dress). They get real colours only when era decay hits.
- App names are generic: Mail, Web, Desk, Chat, Notes, Staff. Dock tooltips use the same words.

## 3. How the desktop frames the 10 minutes

| Phase | What is on the screen |
|---|---|
| Open | Bare desktop, wallpaper, Dock with a badge on Mail. One window open: the offer email in Mail. Menu bar shows clock and "Night Signal FM". |
| Before the shift | "Open the staff portal" opens the Web window. HR portal and station site are pages inside it (back/forward and a plain address bar showing `staff.nightsignal.fm`). |
| Sign in | A login window over the desktop ("Relay OS, desk ND-07"). The sound card is a system dialog. |
| The shift | Desk window is the main window. Chat is a second window. A notification banner slides in when R.'s file arrives. Notes is a third window. Menu bar shows the ON AIR light and listener count (moved out of the Desk top bar). |
| Decay | Era changes restyle the menu bar, Dock, wallpaper and window frames (section 5). |
| Endings | Ending 1: Dock empties and the desktop goes to the login window. Missing: the desktop stays, the Desk window closes itself, a new Desk code is offered (retry, in-world). Home/Voice: see the existing ending text, shown as a full-screen window. No ending text changes. |

## 4. Desktop elements: use, payoff, size

Sizes: S = under 1 hour, M = 1 to 3 hours, L = 3 to 6 hours. Hours are for one developer with the existing code.

| Element | How the game uses it | Horror payoff | Size |
|---|---|---|---|
| Menu bar (top) | Replaces `TopBar`: Relay logo, app name, File/Edit/View/Window/Help (mostly inert), ON AIR light, listening count, sound toggle, desk code, clock. | Always visible. It is the instrument that decays and lies. | M |
| Menu bar clock | Shows the shift clock (01:00 to 04:44). | A later beat shows a different time than the shift clock (beat B). | S (included above) |
| Dock (bottom) | Six apps: Mail, Web, Desk, Chat, Notes, Staff; a divider; Downloads and Trash. Running apps get a dot. Badges for unread. | The Dock is a map of what the player can touch. It loses and changes things. | M |
| Windows with title bar | Wrap existing panels. Draggable is not needed: fixed positions, click to bring to front. | A window that moves or closes by itself reads as "someone else is here". | M |
| Window buttons | Close/minimise/zoom. Only close works (it closes Chat or Notes; it does nothing on Desk). | At era 2+ the close button is greyed or answers "Not now." | S |
| Notifications | Banner top right. Used for: R.'s file arriving, "Desk ND-07 signed in at 01:00", the deactivated user's message. | Better than a chat line for a surprise: it interrupts whatever the player is reading. | M |
| Downloads folder | Opening it shows `handoff-notes.txt`. A second file appears later (beat A). | Files the player did not download. | M |
| Trash | Deleted notes go here (the 3rd close of Notes). Trash icon shows full. Opening it shows the file; the file is gone from it at era 3. | Remorse and a small puzzle: R.'s deleted rules are recoverable once. | S to M |
| Wallpaper | Plain gradient at era 0. Changes per era. At era 3 a station map or a window-lit street. | Cheap, large, visible in every shot. | S |
| Desktop icon | `handoff-notes.txt` sits on the desktop after the download. | Mirrors the existing "download once" rule. | S |
| Spotlight search (Cmd/Ctrl+K) | A small search field that only finds letters and staff. | Cut. Fun but not needed. | L, skip |
| Control Center, widgets, multiple spaces, dragging windows | Not used. | Cut. | skip |
| Login window | Wraps the existing desk sign-in. | Gives a clean "start of shift" beat for the video. | S |
| Boot/shut down | Optional ending beat: "Restart" button on the ending screen. | A satisfying last frame. | S |

## 5. Era decay on the whole desktop

Era is already `data-era` on `.desk`. Move it to the root so the menu bar, Dock, wallpaper and window frames follow. Only tokens and a few rules change (same approach as `era.css`).

| Era | Menu bar | Dock | Wallpaper | Window frames |
|---|---|---|---|---|
| 0 (2026) | Frosted white, rounded, clock with weekday | Floating rounded Dock, soft icons | Cool blue gradient | Rounded, soft shadow |
| 1 (1998) | Grey bar with bevel, a "Start"-like strip along the bottom replaces the floating Dock, clock in a sunken box | Icons become flat 16-colour glyphs in a bottom strip | Flat teal | Square bevels, blue title bar |
| 2 (1986) | Single amber text line, `[clock]` in brackets | Dock becomes a text list of numbered commands along the bottom (`1 Mail  2 Web ...`) | Black | Dashed boxes, glow |
| 3 (1974) | Red, cracked: letters drop out, clock shows `--:--` sometimes | Dock shows only 2 or 3 items; the rest are gaps | Red dark, the 4B street window | Broken frames, tears |

Rules: decay never reverses (already a game rule). The Dock keeps the same keyboard order in every era so keyboard access does not depend on the look. Reduced motion: no drift, no flicker, items swap instantly.

## 6. Existing apps as windows

| Today | Becomes | Notes |
|---|---|---|
| Offer email screen (`offer.ts`) | Mail window (the first and only window at start) | Copy unchanged. "Open the staff portal" opens the Web window. |
| Public station site | Web window, page "nightsignal.fm" | One link away, as now. |
| HR portal | Web window, page "staff.nightsignal.fm" | Same fields, same persona. |
| Desk sign-in + sound card | Login window and a system dialog | Same logic. |
| Desk app (inbox, letter, slot) | Desk window (main) | Keeps the layout and spotlight-cursor. Top bar content moves to the menu bar. |
| Chat | Chat window (second) | Same data. Close hides it; a Dock badge shows unread. |
| R.'s notes | Notes window, opened from the Downloads folder or the desktop icon | Same rule: one download, rule lost per reopen, deleted after the third close; the file goes to Trash. |
| Staff tab | Staff window | Same data. |
| Handoff doc / panel | Not needed (already dropped) | |

## 7. Three desktop-only horror beats

All copy follows `copy.md`: polite, plain, no explaining, no fourth-wall words.

- **A. The Downloads folder.** After Dana is deactivated, Downloads shows a second file the player did not save: `ND-07_shift-log.txt`. Opening it in Notes shows routine lines: times and actions, including ones for the next hour ("04:12 Desk ND-07 signed out"). The log never says why. Size M.
- **B. The two clocks.** At exposure 2 the menu bar clock stops following the shift clock and runs 7 minutes ahead; at era 3 it shows `04:45` while the shift clock shows 03:10. Rule R9 ("Sign out before 04:45") becomes something to measure by. A clock that shows a time the player has not reached yet is calm and bad. Size S once the menu bar exists.
- **C. The notification from R.** At the third close of Notes, a banner: "R. (deactivated): handoff-notes.txt, 1 file", then the file is back in Trash, empty. Alternative: the sender shows as the player's own desk code. Size S.

Optional fourth (cut first): the Trash icon is full from the start, and what is in it is a letter from "Jamie Park, 212 Hale St".

## 8. Risks

| Risk | Mitigation |
|---|---|
| Trademark and trade dress | Section 2. Own name, own icons, grey window buttons, system fonts. Check the video frames for any Apple look-alike before posting. |
| Time. About 2.5 days left, and the user still has to record a video and write the Devpost text | Recommended cut below fits about 1 day. Feature freeze rule: only this proposal's MVP; no new unfreeze. |
| Breaking `?press=1` and `?act=N&exposure=N` | The desktop shell must mount around the existing screens and read the same state. Both URLs must still land on the Desk window with no extra clicks. Add them to a test. |
| Keyboard access | Dock is a toolbar with arrow-key move and Enter. Windows are focusable regions. Escape closes Chat or Notes. Tab order stays the same as today. |
| Reduced motion | Notification slide and era changes swap instantly. |
| Small screens and mobile | Below 900 px wide, show the Desk window full screen and a plain Dock-less menu bar. Not a full desktop. |
| Era decay conflicts | Era token moves to the root. `era.css` selectors on `.desk[data-era]` must be kept working (add the same attribute on the root and the Desk). Run the era screenshot script before and after. |
| 207 tests | Pure rules are not touched. Add only shell tests (Dock keyboard, `?press=1`). |
| Judge confusion | The offer email is still the first screen, so the first 5 seconds look the same as now with a menu bar around it. |
| Looks like a clone | Own colours, own logo, no brushed-metal reflections, and an in-world reason for the computer (the station's own workstation). |

## 9. Recommended cut (about 1 day) and order of work

Do these in order. Stop at any step and the game still works.

1. **Shell and menu bar (M, ~2 h).** A root `Shell` component that wraps the current screens, a menu bar that takes over the Desk top bar content and a clock, wallpaper behind. Era attribute on the root. Check `?press=1`, tests and the era screenshots.
2. **Dock (M, ~2 h).** Six own SVG icons plus Downloads and Trash. Dock switches between Mail / Web / Desk / Chat / Notes / Staff windows. Keyboard toolbar. Running dots and an unread badge.
3. **Windows chrome (S to M, ~1.5 h).** Title bar and three grey buttons around Desk, Chat and Notes. Fixed positions, click to front, Escape closes.
4. **Era decay on the shell (S, ~1 h).** Menu bar, Dock and wallpaper tokens for eras 1 to 3 in `era.css`. Dock gaps at era 3.
5. **Notification for R.'s file and the desktop icon (S, ~1 h).** Replaces the chat file card trigger; the file card in chat can stay as a fallback.
6. **Beat B, the two clocks (S, ~0.5 h).** One extra value for the menu bar clock.

Total about 8 hours. Cut, in this order if time runs out: 6, then 5, then 3 (keep plain windows), then the Dock era variants in step 4 (keep colour tokens only). Do not start: Spotlight search, dragging, widgets, Trash puzzle, shutdown screen, beat A (needs new copy and a new log file; a good post-submit idea).

Not recommended: copying Apple's design as is. It adds a legal risk and no extra scare. A fictional OS gives the same shape with none of the risk.

## 10. Decision needed from the user

Go or no-go on the 1-day cut (steps 1 to 4 minimum). If no-go, the live game is already submit-ready and this proposal can wait for after the contest. The recommendation is steps 1 to 4 only, because the first frame of the demo video gets stronger and the risk to the judge path is small; steps 5 and 6 only if everything is green by noon on 12/3.
