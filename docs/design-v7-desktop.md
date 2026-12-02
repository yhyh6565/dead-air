# Dead Air v7: desktop shell, technical design

Game design: `docs/game-design.md`. Plan and task ids: `docs/plan.md`. This file says how to build it.
Deadline: submit 2026-12-04 20:00 KST (hard 2026-12-05 07:00 KST). Feature freeze 2026-12-03 18:00 KST.

## Questions for the user

| # | Question | Options | Recommendation |
|---|---|---|---|
| Q1 | The name "Relay OS" clashes. A web search finds (a) Relay OS, a commercial AI platform from Relay (relaycommerce.io), and (b) "Relay OS Home Edition", the fictional operating system inside the Steam horror game Personal Diagnostic Companion (a desktop horror game, the same genre and the same device as ours). Other "X OS" names also clash: Lantern OS (open-source project), Carrier OS (an app and a logistics product), Deskline (a software product and a desk-maker's brand) | A. No OS word: "Night Signal Workstation", menu title "Workstation". B. "Night OS". C. Keep "Relay OS" | A. It ties to the station name, has no product in the same class, and the word "OS" is never printed. The doc and code already use A. The name appears only in the menu bar and on the Team page footer |
| Q2 | Scope against the deadline. All six desktop items, the Browser with three sites, Files, the five predecessor notes and whole-desktop era decay come to about 20 agent-hours. With three agents in parallel and one integration pass that is about 9 hours of wall time | A. Full scope, with a go or no-go at 2026-12-03 12:00 KST and the cut list in `docs/plan.md`. B. Cut now: no Dock era variants, no Directory banners, no ND-07 note. C. No-go: ship the live v6 build with the offer email | A. Cuts are ordered so each one leaves a working game. If nothing is green by 12:00 on 12/3, fall to B, then C. The user still needs 12/3 evening and 12/4 for the video and the Devpost text |
| Q3 | Reading a note while on air costs real time because the slot bar keeps draining | A. No pause (the bar and clock keep running). B. Pause the bar while a note window is focused | A. The notes are optional. A pause would remove the pressure the notes are meant to teach against, and the balance run assumes a draining bar |
| Q4 | From the third exposure the menu-bar clock reads 04:45 for several minutes while the shift clock runs on. Some judges may read it as a bug | A. Keep it. M.'s note (arrives at the first dead air or 02:15) says the two clocks disagree. B. Show 04:45 only from the 1974 era's last 60 s | A. The disagreement is the point. The risk is logged below with the cut "two-clock offset" ready |
| Q5 | The ND-07 note (the note you leave for ND-08 after a Missing ending) is not one of the six former workers | A. Include (S, 0.5 h). B. Leave out | A. It makes retry feel like the same system. It is the first cut if time is short |

None of the seven decisions is dropped. Decision 3 asks for all six desktop items; the plan builds them last-to-first by cost so the cheapest (clock) and the most visible (menu bar, Dock, era) land first.

## 1. Principle

The game phase (`public | hr | signin | desk | ending`) stays in `useGame` and keeps meaning what it means today. The desktop is a second, separate store (`useDesktop`) that holds only what the shell needs: which windows are open, their stacking, banners, files, and the state of R.'s file. The shell reads `useGame` and does not write to it, except through the existing actions. This keeps the 207 existing rule tests untouched.

Desk, Chat, the letter list and every mechanic keep their code. They move into windows. Era tokens move from `.desk` to the desktop root.

## 2. Component tree

```
<App>                                   src/App.tsx
  <Desktop data-desktop data-era data-glitch>      src/shell/Desktop.tsx   (owns root attributes, rAF loop, useNoise, skip link)
    <svg era-crush filter/>
    <MenuBar/>                          src/shell/MenuBar.tsx   (logo, app name, labels, <MicMeter/>, <OnAir/>, <Listeners/>, <SoundToggle inline/>, desk code, <MenuClock/>)
    <Dock/>                             src/shell/Dock.tsx      (role=toolbar, roving tabindex, badges, running dots)
    <WindowLayer>                       src/shell/WindowLayer.tsx
      <WindowFrame id="desk">           src/shell/WindowFrame.tsx (title bar, 3 round buttons, Close, focus on press)
        <DeskApp/>                      src/desk/Desk.tsx  (Inbox, Slot, LetterView; shift clock in header)
      <WindowFrame id="chat"><Chat/></WindowFrame>
      <WindowFrame id="notes"><NotesApp/></WindowFrame>     src/apps/NotesApp.tsx (uses HandoffDoc or NoteView)
      <WindowFrame id="mail"><MailApp/></WindowFrame>       src/apps/MailApp.tsx
      <WindowFrame id="files"><FilesApp/></WindowFrame>     src/apps/FilesApp.tsx (Downloads, Trash)
      <WindowFrame id="browser"><BrowserApp/></WindowFrame> src/apps/BrowserApp.tsx (address bar, pages)
    </WindowLayer>
    <BannerHost/>                       src/shell/BannerHost.tsx (one banner, polite live region)
    <SoundPrompt/>                      src/desk/SoundPrompt.tsx (sheet over the desktop at first sign-in)
  </Desktop>
  <EndingFlow/>                         src/endings/EndingScreen.tsx (reduced to pages; rendered inside BrowserApp)
```

Window DOM order is fixed (desk, chat, notes, mail, files, browser). Stacking uses `z-index` from `useDesktop.z`, not DOM order, so tab order never changes.

Unmounted windows: a closed window is not rendered. Desk is the exception: it stays mounted while `phase === 'desk'` so the store clock and the inbox never reset.

## 3. Window manager

No dragging, no resizing (saves about 2 h and removes pointer-capture and keyboard-move work). Positions come from a table and are percentages of the stage, the area between the menu bar and the Dock.

```ts
// src/shell/layout.ts  (parent writes, agent A owns after)
export type WindowId = 'desk' | 'chat' | 'notes' | 'mail' | 'files' | 'browser';
export interface Rect { x: number; y: number; w: number; h: number } // percent of stage
export const LAYOUT: Record<'pre' | 'shift', Record<WindowId, Rect>> = {
  pre:   { mail: {x:22,y:8,w:56,h:64}, browser: {x:10,y:6,w:80,h:74}, desk:{x:5,y:6,w:58,h:66}, chat:{x:66,y:14,w:28,h:34}, notes:{x:64,y:50,w:30,h:28}, files:{x:64,y:50,w:30,h:28} },
  shift: { desk: {x:5,y:6,w:58,h:66}, chat: {x:66,y:14,w:28,h:34}, notes: {x:64,y:50,w:30,h:28}, mail: {x:64,y:46,w:30,h:32}, files: {x:62,y:44,w:32,h:34}, browser: {x:10,y:6,w:80,h:74} },
};
```

Pre-shift uses `pre` (`phase` is `public | hr | signin`); the desk uses `shift`. Right-column windows (chat, notes, mail, files) overlap each other and never cover the Desk. The Browser covers it on purpose.

Window rules (pure, in `desktop.ts`, unit tested):
- `open(id)`: adds to `open` if absent, then focuses. Opening Desk or Chat while `phase !== 'desk'` is ignored.
- `focus(id)`: moves id to the end of `z`. Focus only changes `z` and the focused-window attribute.
- `close(id)`: Desk never closes (`refuse`). Chat refuses from era 2 (`eraFor(exposure) >= 2`). Others close. A refusal sets `refused = { id, at }`; the frame shows "Not now." for 1.5 s and the live region announces it.
- Closing Notes calls `closeNote()` (R.'s counter, section 7).

## 4. Store changes

### 4.1 `useDesktop` (new, `src/state/desktop.ts`, agent A)

```ts
export type NoteId = 'nd01' | 'nd02' | 'nd03' | 'nd04' | 'nd05' | 'nd06' | 'nd07';
export type NotePlace = 'mail' | 'chat' | 'downloads' | 'trash';
export type BrowserPage = 'home' | 'archive' | 'send' | 'hr' | 'team' | 'signin';
export type Folder = 'downloads' | 'trash';

export interface NoteRecord { at: number; place: NotePlace; seen: boolean; deleted?: boolean } // at = shift minute it arrived
export interface Banner { id: string; app: 'Chat' | 'Mail' | 'Files' | 'Trash' | 'Directory'; from?: string; text: string; target: WindowId; folder?: Folder }

export interface DesktopState {
  open: WindowId[];
  z: WindowId[];                       // back to front
  refused: { id: WindowId; at: number } | null;
  folder: Folder;                      // which folder Files shows
  page: BrowserPage;                   // Browser page; mirrors useGame.phase while phase is public | hr | signin
  noteOpen: NoteId | null;             // the file Notes shows
  notes: Partial<Record<NoteId, NoteRecord>>;
  handoff: { downloaded: boolean; opens: number; gone: boolean };   // nd06 only
  banners: Banner[];                   // queue; first is shown
  held: boolean;                       // true during a flood: banners wait

  openWindow(id: WindowId): void;
  focusWindow(id: WindowId): void;
  closeWindow(id: WindowId, era: Era): void;
  setFolder(f: Folder): void;
  setPage(p: BrowserPage): void;
  openNote(id: NoteId): void;          // counts a reopen for nd06; closes the previous file first
  closeNote(): void;                   // third close of nd06 sets handoff.gone and moves it to the Trash
  deliverNote(id: NoteId, opts?: { silent?: boolean }): void;   // adds the record; pushes a banner unless silent
  pushBanner(b: Banner): void;
  dismissBanner(): void;
  setHeld(h: boolean): void;
  resetForShift(): void;               // new desk code: keep notes, handoff and open windows
  resetAll(): void;                    // newShift(): everything
}
```

`page` is derived on entry: `useGame.goTo('hr')` and `signIn()` already change `phase`; the Browser maps `phase` to its page (`public -> home`, `hr -> hr`, `signin -> signin`) unless the reader navigated inside the Browser (archive, send, team). No change to `goTo`.

### 4.2 `useGame` (agent C, `src/state/store.ts`)

| Change | Why |
|---|---|
| `scrollUps: number` and `noteScrollBack()` | Today the count is a module variable (`desk/scrollBack.ts`). The note trigger needs it in the store. Inbox calls `noteScrollBack()`; the module file is deleted |
| `retry()` keeps `scrollUps` (shift counter) | Same as floods and echoes |
| `newShift()` resets `scrollUps` | New shift |
| No change to `phase`, `act`, `exposure`, rules | Keeps the 207 tests |

### 4.3 Notes bridge (agent C, `src/state/notesBridge.ts`)

One subscriber, started by `startNotesBridge()` (agent C writes it; agent A calls it from `main.tsx`). On each `useGame` change it builds `NoteSignals` (section 7), calls pure `notesDue(signals, unlocked)` and, for each id returned, calls `useDesktop.deliverNote(id)`. It runs at most once per animation frame. It does nothing while `locked`. `deliverNote` pushes the banner; `BannerHost` waits while `held`.

The flood sets `held` through `beginFlood/endFlood` (one line in each action, agent C).

### 4.4 Pure helpers (parent writes first, `src/state/format.ts`)

Moved out of `TopBar.tsx` so `MenuBar` and `Desk` both use them: `formatClock`, `listeners`, and new `menuClockMin(shiftMin, exposure)`, `preludeClock(elapsedMs)`.

```ts
export const menuClockMin = (shift: number, exposure: number): number =>
  exposure <= 1 ? shift : exposure === 2 ? Math.min(shift + 7, 225) : 225;
// Pre-shift workstation clock: 00:52 at boot, +1 minute per 20 s, held at 00:59.
export const preludeClock = (elapsedMs: number): string => `00:${String(Math.min(59, 52 + Math.floor(elapsedMs / 20_000))).padStart(2, '0')}`;
```

`formatClock` is given minutes after 01:00 and clamps `225` to `04:45`.

## 5. Era tokens move to the root

| Today | v7 |
|---|---|
| `<div className="desk" data-surface="desk" data-era data-glitch>` | `<div className="desktop" data-desktop data-era data-glitch>` in `Desktop.tsx`. Desk keeps `data-surface="desk"` on its own window body (used by tests and flood capture is retargeted, see 6) |
| `src/desk/era.css` selectors `.desk[data-era="n"] ...` | `src/shell/era.css` (moved, not copied) with `.desktop[data-era="n"]`. Token blocks unchanged. Surface rules for `.desk-top` are replaced by `.menubar`, `.dock`, `.wframe`, `.wallpaper` rules |
| Era glitch (650 ms) driven in `Desk.tsx` by `useEffect` on `eraFor(exposure)` | Same hook in `Desktop.tsx` (`useEraBreak`), same `ERA_GLITCH_MS`; no break under reduced motion |
| Tokens apply to the desk only | Tokens apply to everything under `.desktop`. The page inside the Browser inherits them, so the public site also ages (intended). `public.css` already reads the tokens |

Wallpaper: one element `.wallpaper` with a per-era CSS gradient; era 3 adds one inline SVG of a lit window (static). Dock era variants: era 1 flat strip, era 2 text row, era 3 hidden items (`opacity: 0`, shown on `:hover`, `:focus-visible` and under the spotlight mask). The element order and `tabindex` never change.

## 6. Reuse and split of existing components

| Today | Becomes | Work |
|---|---|---|
| `src/App.tsx` | Renders `Desktop` for every phase; `phase === 'ending'` keeps the desktop and the Browser shows the ending pages | A |
| `src/desk/Desk.tsx` | `DeskApp`: inbox, slot, letter, shift clock header. Removes the panel state, the tab nav, the notes state, the era hook, TopBar and SoundPrompt | B |
| `src/desk/TopBar.tsx` | Deleted. Content split: `MenuBar` (ON AIR, mic meter, listeners, sound, desk code, clock) and the Desk window header (shift clock, `data-testid="shift-clock"`). `useNoise()` moves to `Desktop.tsx` | A (MenuBar), B (header) |
| `src/desk/Chat.tsx` | Same chat. `NotesFile` becomes `FileCard` taking a `NoteId` (R. and K.). It calls `useDesktop.openNote` and the 0.9 s download then `deliverNote` for K. The `notes` and `onOpenNotes` props are removed | B |
| `src/desk/HandoffDoc.tsx` | Unchanged content. Rendered by `NotesApp` when `noteOpen === 'nd06'`; `notesMissing(opens)` reads `handoff.opens` | B |
| `src/desk/StaffTab.tsx` | Becomes the `TeamPage` in the Browser (HR portal). Reads `STAFF`, `COLLEAGUE_STAFF`, `gone`. The Staff tab and its focus code are deleted | B |
| `src/public/PublicSite.tsx` | The `Shell`, `pub-wrap`, `pub-brand` page chrome becomes the Browser content area. `Home`, `Archive`, `SendLetter`, `HrPortal`, `SignIn` become exported pages; `OfferMail` moves to `MailApp`. `window.scrollTo` becomes scroll on the content container | B |
| `src/endings/EndingScreen.tsx` | `Missing` (Team page with ND-07 Missing), `Home` (Send a letter), `DeadAir` (Archive) render as Browser pages after the 2.5 s silence. `Shell` and the full-screen layout are removed. `useAfterSilence` stays | B |
| `src/desk/SoundPrompt.tsx` | Same logic, mounted by `Desktop` as a sheet | A |
| `src/audio/SoundToggle.tsx` | `inline` use inside `MenuBar`; the floating copy is removed | A |
| `src/effects/flood.ts` | Capture root changes from `[data-surface="desk"]` to `[data-desktop]` so the menu bar, Dock and windows all fill. Banner layer has `data-flood-skip` | A |
| `src/effects/effects.css` | `.desk-top__onair` becomes `.menubar__onair`; the desk shake targets `.window-layer`; `html[data-vu]` and `html[data-echo]` rules point at the menu bar | A |
| `src/effects/useNoise.ts` | Same thresholds. Called once from `Desktop`. Pointer speed over banners and the Dock counts like anywhere else | A |
| `src/state/url.ts` | `?press=1` and `?act=N` open Desk and Chat and call `deliverNote(id, { silent: true })` for notes already due | C |

## 7. Predecessor notes: data and rules

### 7.1 Data shape (`src/data/notes.ts`, copy by agent C from `docs/game-design.md` section 8; types by the parent)

```ts
export type NoteTrigger =
  | { kind: 'signin' }
  | { kind: 'clock'; min: number }                                  // minutes after 01:00
  | { kind: 'count'; signal: 'deadAir' | 'loud' | 'echo' | 'flood' | 'wrongAired' | 'scrollUp'; atLeast: number }
  | { kind: 'exposure'; atLeast: number }
  | { kind: 'deskCode'; atLeast: number };

export interface Note {
  id: NoteId;
  author: { code: string; name: string };      // { code: 'ND-01', name: 'M.' }
  forCode: string;                              // 'ND-02'
  place: NotePlace;
  file: string;                                 // 'handoff-ND-02.txt'; mail uses subject
  subject?: string;                             // mail only
  changed: '04:44' | '04:45';
  triggers: NoteTrigger[];                      // any one is enough; every note except nd06 and nd07 has a clock trigger
  banner: Omit<Banner, 'id'> | null;            // null: silent badge only (nd07)
  lines: LetterLine[];                          // reuses { id, text, hidden? }; at most one hidden per note
}
```

Triggers (clock in minutes after 01:00; 225 = 04:45):

| Id | Author | Triggers |
|---|---|---|
| nd06 | R. | `signin` |
| nd01 | M. | `count deadAir >= 1`, `clock 75` |
| nd05 | K. | `count loud >= 1`, `count echo >= 1`, `clock 95` |
| nd02 | J. | `count flood >= 1`, `count wrongAired >= 1`, `clock 110` |
| nd03 | S. | `exposure >= 1`, `clock 130` |
| nd04 | D. | `count scrollUp >= 1`, `clock 172` |
| nd07 | ND-07 | `deskCode >= 8` |

`nd06` is delivered by the existing chat script (`C1` file card, `on: 'signin'`) and recorded in `useDesktop.notes` at sign-in so Files and the Dock badge agree. R.'s content stays in `src/data/handoff.ts`.

### 7.2 Pure function (`src/state/notes.ts`, agent C)

```ts
export interface NoteSignals {
  phase: Phase; clock: number; exposure: number; deskCode: number;
  deadAir: number; loud: number; echo: number; flood: number; wrongAired: number; scrollUp: number;
}
export function triggerMet(t: NoteTrigger, s: NoteSignals): boolean;
/** Ids that become due now: not yet unlocked, some trigger met, phase 'desk'. Sorted in NOTES order. */
export function notesDue(s: NoteSignals, unlocked: ReadonlySet<NoteId>): NoteId[];
```

Signal sources: `deadAir = log.deadAirCount`, `loud = log.noiseEvents`, `echo = echoes`, `flood = floodCount`, `wrongAired = contam.length`, `scrollUp = scrollUps`, `deskCode = deskCode`.

Behaviour:
- Returns nothing unless `phase === 'desk'` (so nothing arrives after the ending or before sign-in).
- A note once delivered stays (Missing and retry never remove it). Retry does not roll `notes` back.
- Silent delivery (`?press=1`, `?act=N`) calls `deliverNote(id, { silent: true })`: record and badge, no banner.
- During `locked` the bridge waits. When the lock ends the bridge delivers.

### 7.3 Property tests to write (`tests/state/notes.property.test.ts`, fast-check)

| # | Property |
|---|---|
| N1 | Monotone: if every counter and the clock of s2 are at least those of s1 (same phase, deskCode), then `notesDue(s2, {})` contains `notesDue(s1, {})` |
| N2 | Fallback: for any counters, when `clock >= 172` and `phase === 'desk'` and `deskCode < 8`, `nd01..nd05` are all due |
| N3 | Nothing outside the desk: `phase !== 'desk'` gives `[]` |
| N4 | No repeats: no id in `unlocked` is returned; applying the result twice returns `[]` the second time |
| N5 | Quiet start: at `clock < 75`, all counters 0, exposure 0, deskCode 7: only `nd06` is due |
| N6 | `nd07` is due exactly when `deskCode >= 8` and no other counter matters |
| N7 | Event beats clock: for each count trigger, setting that counter to 1 at clock 0 makes the note due |
| N8 | Order and shape: result is sorted in NOTES order and has no duplicates |
| M1 | `menuClockMin` equals the shift clock when exposure is 0 or 1; is never below it; is never above 225; is non-decreasing in both clock and exposure |
| M2 | `preludeClock` is non-decreasing and never past `00:59` |
| W1 | Windows: `focus` keeps `z` a permutation of `open`; Desk never closes; closing Chat at era >= 2 is refused |
| H1 | Handoff counter: after opens 1, 2, 3 the missing rules are `[]`, `[R7]`, `[R7, R4]`; R8 and R9 are never missing; the third close sets `gone` and puts nd06 in the Trash with 0 KB; further opens do nothing |

Content tests (`tests/content/content.test.ts`): no note contains `!`, a banned word (player, level, game, retry, click, save, exposure, quota, segment, act) or a persona name; at most one hidden line per note; every note except nd06 and nd07 has a clock trigger of at most 215; every file name is unique; every author code is ND-01..ND-05 and `forCode` is the next code.

## 8. Judge and test paths

| Path | Windows | Notes |
|---|---|---|
| none | `mail` only (offer email) | Dock Mail badge 1; prelude clock |
| `?press=1` | `desk`, `chat`; Desk focused; Browser, Mail, Notes, Files closed | `useGame.setPersona(default)` then `signIn()`; the R. banner appears after 1.2 s; no sound card |
| `?act=N&exposure=N` | Same as `?press=1` | `jumpTo`; due notes delivered silently; era from exposure |

`initFromUrl` stays in `src/state/url.ts`. It calls `useDesktop.getState().openWindow('desk')` and `('chat')`. `url.test.ts` gains the window assertions.

## 9. Test plan

### 9.1 Existing tests that change

| File | Change | Agent |
|---|---|---|
| `tests/state/url.test.ts` | Add: `?press=1` and `?act=N` leave exactly `desk` and `chat` open, desk focused | C |
| `tests/state/store.test.ts`, `v6store.test.ts` | New `scrollUps` field and `noteScrollBack` | C |
| `tests/desk/desk.test.tsx` | Top bar items (ON AIR, mic meter, listeners) are no longer in the Desk; shift clock is in the Desk header. Render `Desktop` where the test needs the menu bar | B |
| `tests/desk/listeners.test.tsx` | Import `listeners` from `src/state/format.ts` | C |
| `tests/desk/panels.test.tsx` | Staff tab and notes-panel tests removed; notes tests move to `tests/apps/notes.test.tsx` | B |
| `tests/desk/contamination.test.tsx` | Staff tab rows become Team page rows in the Browser | B |
| `tests/desk/era.test.tsx` | Selectors move from `.desk[data-era]` to `[data-desktop][data-era]`; add menu bar, Dock and wallpaper tokens per era | A |
| `tests/effects/flood.test.tsx` | Capture root is `[data-desktop]`; menu bar and Dock text fill; banner layer skipped | A |
| `tests/effects/noise.test.tsx`, `echo.test.tsx` | ON AIR and meter selectors point at the menu bar | A |
| `tests/endings/endings.test.tsx` | Endings render inside the Browser window after the silence; windows close first | B |
| `tests/public/public.test.tsx`, `offer.test.tsx` | `PublicSite` becomes Mail (offer) and Browser pages. Same copy assertions, new containers | B |
| `tests/a11y/a11y.test.tsx` | Axe on the whole `App` in each era and with every window open; Dock keyboard tests | A |
| `tests/audio/audio.test.tsx` | Toggle lives in the menu bar | A |
| `tests/content/content.test.ts` | Add notes lint (section 7.3) and the Canal Row letter change; `staff` logs end with `04:45 File changed.` | C |
| `tests/sim/balance.test.ts` | No change expected. Run to confirm | C |

### 9.2 New tests

| File | Covers |
|---|---|
| `tests/state/notes.property.test.ts` | N1 to N8 |
| `tests/state/format.test.ts` | M1, M2, `formatClock(225)` |
| `tests/state/desktop.test.ts` | W1, H1, banner queue, `held` |
| `tests/shell/dock.test.tsx` | Roving tabindex, arrow keys, Enter opens and focuses, order identical in all four eras, badges, running dots |
| `tests/shell/windows.test.tsx` | Fixed DOM order, z-order changes, Escape closes and returns focus, "Not now." is announced |
| `tests/shell/banner.test.tsx` | One at a time, no focus change, waits while held, 10 s under reduced motion |
| `tests/shell/judge.test.tsx` | `?press=1` and `?act=3&exposure=3` windows and silent notes |
| `tests/apps/files.test.tsx` | Downloads and Trash lists, empty states, nd04 in the Trash, nd06 moves on the third close and opens empty |
| `tests/apps/notes.test.tsx` | Every open path counts (chat card, Downloads, Notes); switching files counts as a close; R7 then R4 missing; R8 and R9 never missing; hidden line reveals under the spotlight |
| `tests/apps/browser.test.tsx` | Address bar text per page; Team link only after details are confirmed; Team shows 6 Missing plus colleagues once gone |

Manual (qa-player): one run per ending in a real browser; reduced motion run; keyboard-only run to the first ON AIR; era screenshots at four exposures (existing script) with the whole desktop; 60 fps check with five windows open.

## 10. Risks

| Risk | Likelihood | Effect | Mitigation |
|---|---|---|---|
| Look-alike of a real OS in the video | Medium | Devpost rule on trademarks | Grey buttons, own logo and icons, no brushed or frosted effect beyond the menu bar, system fonts. Frame-by-frame look at the final video |
| `?press=1` breaks | Low | Judges cannot reach the game | `tests/shell/judge.test.tsx`; manual check in a private window before submit |
| Flood clone is heavy with the whole desktop | Medium | Frame drops during the lock | Clone only visible windows; cap 2,500 text nodes (test); banner layer skipped |
| Spotlight position wrong inside windows | Medium | Hidden lines fail to show | `usePointerVars` already writes position relative to the element; add a test in a window with an offset |
| Era CSS rename misses a selector | Medium | A window stays modern in a later era | Move the file, do not copy; grep `\.desk\[data-era` must return nothing; era screenshot per window |
| Contrast fails in some era x window pair | Medium | Axe failure | Axe test loops eras and windows |
| Notes arrive during a flood lock | Medium | Banner hidden or notes lost | `held` and the bridge wait; test |
| Retry shows the same banners again | Low | Noise | `deliverNote` ignores ids already recorded |
| Counting reopens wrong (second open path) | Medium | Rules lost too early or never | One counter in the store, all open paths call `openNote`; H1 and notes tests |
| The 04:45 menu clock reads as a bug | Medium | Judge confusion | M.'s note; Q4; cut = hold it at the shift clock |
| Public pages assume a full page (`window.scrollTo`, `body` scroll) | High | Broken pages in a window | Scroll container in Browser; B tests |
| Small screens | Medium | Overlap | Below 900 px show only the Desk window and the best-on-desktop note |
| Schedule | Medium | Not finished | Plan cut list; gate at 12:00 on 12/3; fall back to the live build |

## 11. Work split: three agents in separate git worktrees

The parent writes the contract first and no agent edits another agent's files. All branches start from the contract commit. Merge order: C, then A, then B. Each agent runs its own tests and `tsc --noEmit` before handing over.

### 11.1 Contract (parent, 1.5 h, one commit before the agents start)

| File | Content |
|---|---|
| `src/shell/layout.ts` | `WindowId`, `Rect`, `LAYOUT` (section 3) |
| `src/state/desktopTypes.ts` | `NoteId`, `NotePlace`, `BrowserPage`, `Folder`, `NoteRecord`, `Banner`, `DesktopState` (section 4.1) |
| `src/state/desktop.ts` | Stub `useDesktop` with the full action list as no-ops (A fills it in) |
| `src/state/format.ts` | `formatClock`, `listeners`, `menuClockMin`, `preludeClock` implemented; `TopBar.tsx` imports them |
| `src/data/notes.ts` | Types `Note`, `NoteTrigger`; `NOTES: Note[] = []` (C fills it) |
| `src/state/notes.ts` | Types `NoteSignals` and function signatures with `throw new Error('todo')` (C fills it) |
| `docs/design-v7-desktop.md` section 12 | Test ids and class names every agent uses |

### 11.2 Agent A: shell (about 4.5 h)

Owns: `src/shell/**`, `src/state/desktop.ts`, `src/App.tsx`, `src/main.tsx` (mount only), `src/ui/tokens.css`, `src/desk/era.css` (moved to `src/shell/era.css`), `src/effects/**` (selectors, flood root), `src/audio/SoundToggle.tsx`, `src/desk/SoundPrompt.tsx`, `tests/shell/**`, `tests/state/desktop.test.ts`, `tests/desk/era.test.tsx`, `tests/effects/**`, `tests/audio/**`, `tests/a11y/**`.
Does: Desktop, MenuBar (MicMeter, OnAir, Listeners, MenuClock), Dock with badges and eras, WindowFrame, WindowLayer, BannerHost, icons (CSS and inline SVG), wallpaper, era CSS for the whole desktop, `useEraBreak`, desktop store, flood root, a11y.

### 11.3 Agent B: apps and desk (about 5.5 h)

Owns: `src/apps/**`, `src/desk/Desk.tsx`, `Chat.tsx`, `HandoffDoc.tsx`, `Inbox.tsx`, `LetterView.tsx`, `Slot.tsx`, `StaffTab.tsx` (to be removed), `TopBar.tsx` (to be removed), `labels.ts`, `desk.css`, `scrollBack.ts` (to be removed), `src/public/**`, `src/endings/**`, `src/data/site.ts`, `tests/apps/**`, `tests/desk/{desk,panels,contamination,inbox}.test.tsx`, `tests/public/**`, `tests/endings/**`.
Does: MailApp (offer, M.'s mail), BrowserApp (address bar, pages, Team), FilesApp, NotesApp (R.'s doc, `NoteView` for the others with spotlight reveal), Chat `FileCard`, Desk slimmed with the shift clock header, ending pages inside the Browser, public pages without page chrome.

### 11.4 Agent C: state, content, notes (about 4.5 h)

Owns: `src/state/{store,notes,notesBridge,chatFeed,url,rules}.ts`, `src/data/{notes,chat,letters,staff,ladder,types}.ts`, `scripts/lint-content.mjs`, `tests/state/**` (except `desktop.test.ts`), `tests/content/**`, `tests/sim/**`, `tests/desk/listeners.test.tsx`.
Does: `notesDue`, the bridge, `scrollUps`, `newShift` and `retry` behaviour, K.'s file line in `chat.ts`, the Canal Row letter edit, `04:45 File changed.` log lines, notes copy from the game design, lint rules, property tests, balance run.

### 11.5 Order and size

| Step | Who | Hours | Starts after |
|---|---|---|---|
| 0 | Parent: contract commit | 1.5 | now |
| 1 | A, B, C in parallel | 4.5, 5.5, 4.5 | step 0 |
| 2 | Parent: merge C, A, B; fix seams; `npm test`, build | 2 | step 1 |
| 3 | qa-player runs, era screenshots, reduced motion | 1 (parallel with step 2 fixes) | step 2 |
| Wall time | | about 9 h | |
| Agent hours | | about 17 | |
| Extras (cut-first) | ND-07 note, Directory banners, Dock text row and gaps, Close "Not now.", two-clock offset | +2.5 h, parallel | step 1 |

Time line: contract by 2026-12-02 18:30; agents run overnight; integration 2026-12-03 morning; go or no-go at 12:00; freeze 18:00; video and Devpost text 12/3 evening to 12/4; submit before 12/4 20:00.

## 12. Names every agent uses

| Thing | Name |
|---|---|
| Root | `<div className="desktop" data-desktop data-era data-glitch>` |
| Test ids | `shift-clock` (Desk header), `menu-clock`, `vu`, `onair`, `listeners`, `dock`, `dock-<id>`, `window-<id>`, `banner`, `wallpaper`, `file-<noteId>` |
| Window roles | `role="region"` with `aria-label` "Desk", "Chat", "Notes", "Mail", "Files", "Browser" |
| Dock item ids | `mail browser desk chat notes files trash` |
| CSS prefixes | `menubar__`, `dock__`, `wframe__`, `banner__`, `files__`, `browser__`, `mailapp__`, `notesapp__` |
| Era | attribute `data-era="0..3"` on `.desktop` only |

## 13. `.kiro` files to rewrite during implementation

Do not touch them now. Each is rewritten in full (no appended history) by the agent that owns the area, in the same PR as the code.

### Steering

| File | What changes |
|---|---|
| `.kiro/steering/product.md` | Concept, Pressures, Arc, Endings and Decisions rewritten for the desktop frame: one fictional workstation, six apps, predecessor notes, era decay on the whole desktop, `?press=1` meaning. Points at `docs/game-design.md` (v7) |
| `.kiro/steering/copy.md` | Add: desktop words allowed (window, file, folder, trash, download, mail); banner copy rule (app, sender, one line, no explanation); notes voice (written to one person, repeat one fact from the author's log, never "I worked here"); remove the line about former staff writing as listeners; banned-word list is unchanged |
| `.kiro/steering/structure.md` | New tree: `src/shell/`, `src/apps/`, `src/state/{desktop,notes,notesBridge,format}.ts`, `src/data/notes.ts`; remove TopBar, StaffTab and `scrollBack.ts`; ids `nd01..nd07`; spec list gains `desktop` |
| `.kiro/steering/tech.md` | Add: no drag or resize (fixed layout), blur only on menu bar and Dock in the first era, `useDesktop` is separate from `useGame`, the flood captures `[data-desktop]`; spec list unchanged otherwise |

### Specs (each has `requirements.md`, `design.md`, `tasks.md`)

| Spec | What changes |
|---|---|
| `.kiro/specs/desk` | R1 layout (Desk window, no top bar, no Staff tab, shift clock in the header); R19 to R21 (R.'s file: Downloads and Trash path, one counter for all open paths); R22 to R25 chat plus K.'s file; tasks 1, 7, 8, 14 replaced; new tasks for the shift clock header |
| `.kiro/specs/public-site` | Pages become Browser pages with an address bar; offer email becomes the Mail app; Team page and the Team link rule; sign-in page and sound card sheet |
| `.kiro/specs/game-state` | Add `scrollUps`; note signals and `notesDue` as pure rules with N1 to N8; `menuClockMin`; `retry` keeps notes; the exposure requirement states the three ways it shows |
| `.kiro/specs/text-effects` | Flood captures the desktop root; echo and VU target the menu bar; spotlight works in any window and in Notes |
| `.kiro/specs/audio` | The toggle is in the menu bar; sound card is a sheet; stings unchanged |
| `.kiro/specs/endings` | Endings render in the Browser after the silence and after windows close; the era stays; "Missing" flips ND-07 on the Team page |
| `.kiro/specs/desktop` (new) | Shell: menu bar, Dock, windows, banners, era on the whole desktop, notes arrival, judge paths, accessibility and performance limits from `docs/game-design.md` sections 15 and 16 |

Also check `.kiro/agents/*.json` (ui-builder, state-engineer, effects-audio, copywriter) for file ownership lists that name `src/desk/TopBar.tsx` or `src/desk/era.css`, and `.kiro/hooks/content-lint.kiro.hook` for the data paths it watches (add `src/data/notes.ts`).
