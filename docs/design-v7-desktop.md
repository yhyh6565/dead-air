# Dead Air v7: desktop shell, technical design

Game design: `docs/game-design.md`. Plan and task ids: `docs/plan.md`. Agent briefs: `docs/v7-briefs/`. This file says how to build it.
Deadline: submit 2026-12-04 20:00 KST (hard 2026-12-05 07:00 KST). Feature freeze 2026-12-03 18:00 KST.

## Rulings (user, 2026-12-02, binding)

| # | Ruling |
|---|---|
| Scope | Build everything in `docs/game-design.md`. Nothing is cut in advance. The only fallback is to submit the live v6 build if the 12/3 00:00 check fails |
| Q1 | The system is called "Night Signal Workstation". The menu bar says "Night Signal". The word "OS" is not printed. ("Relay OS" is a Relay commerce AI platform and a fictional OS in a Steam horror game) |
| Q3 | No pause while reading a note. The slot bar and the shift clock keep running |
| Q4 | The menu clock stops at 04:45 from exposure 3. M.'s note arrives when exposure first reaches 2 and says "I went by the corner, and I am not there." The Desk header always shows "Shift HH:MM" |
| Q5 | ND-07 keeps a note for the next desk. It states a wrong fact and a feeling, never a rule or the answer to the 4B letter. Files and Trash stay in the Dock in every era, so it can always be found |

## 1. Principle

The game phase (`public | hr | signin | desk | ending`) stays in `useGame` and keeps its meaning. The desktop is a second store (`useDesktop`) that holds what the shell needs: open windows, stacking, banners, note records, the state of R.'s file. `useDesktop` reads `useGame` (phase, act, clock) and never writes to it. `useGame` never imports `useDesktop`. The one file that watches both and connects them is `src/state/desktopBridge.ts`, owned by agent C. This keeps the 207 existing rule tests untouched.

Desk, Chat, the inbox and every mechanic keep their code. They move into windows. Era tokens move from `.desk` to the desktop root.

## 2. Component tree

```
<App>                                   src/App.tsx (A)
  <Desktop data-desktop data-era data-glitch>      src/shell/Desktop.tsx (A): root attributes, startTicker(), useNoise(), skip link
    <svg era-crush filter/>
    <MenuBar/>                          src/shell/MenuBar.tsx (A): logo, "Night Signal", app name, labels, SoundToggle inline (speaker icon), MenuClock. ON AIR, listeners and the mic meter are in the Desk header (src/desk/Desk.tsx)
    <Wallpaper/>                        src/shell/Wallpaper.tsx (A)
    <WindowLayer>                       src/shell/WindowLayer.tsx (A)
      <WindowFrame id="desk"><Desk/></WindowFrame>              src/desk/Desk.tsx (B)
      <WindowFrame id="chat"><Chat/></WindowFrame>              src/desk/Chat.tsx (B)
      <WindowFrame id="notes"><NotesApp/></WindowFrame>         src/apps/NotesApp.tsx (B)
      <WindowFrame id="mail"><MailApp/></WindowFrame>           src/apps/MailApp.tsx (B)
      <WindowFrame id="files"><FilesApp/></WindowFrame>         src/apps/FilesApp.tsx (B)
      <WindowFrame id="browser"><BrowserApp/></WindowFrame>     src/apps/BrowserApp.tsx (B)
    </WindowLayer>
    <Dock/>                             src/shell/Dock.tsx (A)
    <BannerHost/>                       src/shell/BannerHost.tsx (A)
    <SoundPrompt/>                      src/desk/SoundPrompt.tsx (A)
  </Desktop>
```

The ending pages render inside `BrowserApp` (B). DOM order of windows is fixed (desk, chat, notes, mail, files, browser). Stacking uses `z-index` from `useDesktop.z`, never DOM order, so tab order never changes.

A closed window is not rendered. Desk stays mounted while `phase === 'desk'` so the inbox and clock never reset.

## 3. Window manager

No dragging, no resizing. Positions come from `LAYOUT`, in percent of the stage (the area between the menu bar and the Dock).

```ts
// src/shell/layout.ts (contract)
export type WindowId = 'desk' | 'chat' | 'notes' | 'mail' | 'files' | 'browser' | 'browser2'; // browser2: scene B (section 6.1)
export interface Rect { x: number; y: number; w: number; h: number } // percent of stage
export const SMALL_SCREEN_PX = 1100;
export const LAYOUT: Record<'pre' | 'shift', Record<WindowId, Rect>> = {
  pre:   { mail: {x:22,y:8,w:56,h:64}, browser: {x:10,y:6,w:80,h:74}, desk:{x:5,y:6,w:58,h:66}, chat:{x:66,y:6,w:28,h:30}, notes:{x:64,y:38,w:30,h:44}, files:{x:60,y:44,w:34,h:36} },
  shift: { desk: {x:5,y:6,w:58,h:66}, chat: {x:66,y:6,w:28,h:30}, notes: {x:64,y:38,w:30,h:44}, mail: {x:60,y:48,w:34,h:34}, files: {x:60,y:44,w:34,h:36}, browser: {x:10,y:6,w:80,h:74} },
};
/** Windows fully inside a higher window's rect. They are rendered `inert`. */
export function coveredWindows(open: WindowId[], z: WindowId[], layout: Record<WindowId, Rect>): WindowId[];
```

The parent measures the layout at 1366 by 768 and 1280 by 720 before T05 and adjusts numbers only (not the shape).

Rules (pure, in the contract, tested):
- `openWindow(id)`: while `phase` is `public | hr | signin`, only `mail` and `browser` open. While `phase === 'desk'` all open. While `phase === 'ending'` only `browser` and `mail`. Otherwise ignored and returns false. Opening adds to `open` and focuses.
- `focusWindow(id)`: moves `id` to the end of `z`. `WindowFrame` calls it on press and on `focus-within`.
- `closeWindow(id, era)`: Desk never closes. Chat refuses from era 2 (1986). A refusal sets `refused = { id, at }`; the frame shows "Not now." for 1.5 s and the live region announces it. Closing `notes` while R.'s file is shown counts one close (section 5).

## 4. Stores

### 4.1 `useDesktop` (`src/state/desktop.ts`, contract, real implementation)

```ts
export type NoteId = 'nd01' | 'nd02' | 'nd03' | 'nd04' | 'nd05' | 'nd06' | 'nd07';
export type NotePlace = 'mail' | 'chat' | 'downloads' | 'trash';
export type BrowserPage = 'home' | 'archive' | 'send' | 'hr' | 'team' | 'signin';
export type Folder = 'downloads' | 'trash';

export interface NoteRecord { at: number; place: NotePlace; seen: boolean; empty?: boolean } // at = shift minute; empty = 0 KB (R.'s file after deletion)
export interface Banner {
  id: string;
  app: 'Chat' | 'Mail' | 'Files' | 'Trash' | 'Directory';
  from?: string;            // 'R. (deactivated)'
  text: string;
  target: WindowId;         // window to bring forward
  folder?: Folder;          // Files: which folder
  page?: BrowserPage;       // Browser: which page (Directory -> 'team')
  note?: NoteId;            // open this note in Notes (only if R.'s page is not on screen, else the target is Files)
}

export interface DesktopState {
  open: WindowId[];
  z: WindowId[];                       // back to front
  refused: { id: WindowId; at: number } | null;
  folder: Folder;
  page: BrowserPage;                   // the one Browser page value; the bridge sets it from phase changes, the Browser sets it on navigation
  noteOpen: NoteId | null;
  notes: Partial<Record<NoteId, NoteRecord>>;
  handoff: { opens: number; closes: number; gone: boolean };   // nd06 only
  banners: Banner[];                   // queue; the first is shown

  openWindow(id: WindowId): boolean;
  focusWindow(id: WindowId): void;
  closeWindow(id: WindowId, era: Era): boolean;
  setFolder(f: Folder): void;
  setPage(p: BrowserPage): void;
  openNote(id: NoteId, now?: number): boolean;   // false when refused ("Not now.")
  deliverNote(id: NoteId, opts?: { silent?: boolean }): void;
  pushBanner(b: Omit<Banner, 'id'>): void;
  dismissBanner(): void;
  resetForShift(): void;               // retry: keep notes, handoff and windows; clear banners and refusal
  resetAll(): void;                    // newShift
}
export const handoffMissing = (opens: number): string[]; // [] , ['R7'], ['R7','R4']
```

Behaviour that is tested (W1, H1, B1 to B3 below):
- `openNote(id)`: needs a record in `notes`. If `noteOpen === 'nd06'` and `id !== 'nd06'` it returns false and sets `refused` on `notes`. If R.'s file is not currently shown and not gone, `handoff.opens` goes up by one; calls within 300 ms of the last `openNote('nd06')` are ignored. It sets `seen`, `noteOpen = id`, and opens the Notes window.
- Closing the Notes window while `noteOpen === 'nd06'` adds one to `handoff.closes`. When `closes >= 3` (and `opens >= 3`): `handoff.gone = true`, the record moves to `place: 'trash'`, `empty: true`, and a Trash banner is pushed. `noteOpen` becomes null after any close.
- `deliverNote(id)` does nothing if the record exists. Otherwise it adds `{ at: clock, place from NOTES, seen: false }` and, unless `silent`, pushes the banner from `NOTES[id].banner`.
- `pushBanner`: dropped when `useGame.act >= 3` and `app !== 'Directory'`. This is where "Act 3 gives a badge only" lives. The banner queue holds at most 3; a fourth replaces nothing and is dropped.
- A banner with `note` set: if `noteOpen === 'nd06'` its target becomes `files` with `folder` from the record.

`BannerHost` reads `useGame.locked` and does not start or advance a banner while it is true. There is no `held` field.

### 4.2 `useGame` (agent C, `src/state/store.ts`)

| Change | Why |
|---|---|
| `scrollUps: number` and `noteScrollBack()` | The count is a module variable today (`desk/scrollBack.ts`). The note trigger needs it in the store. Inbox calls `noteScrollBack()`; B deletes `scrollBack.ts` |
| `retry()` keeps `scrollUps` | Shift counter, like floods and echoes |
| `newShift()` resets `scrollUps` | New shift |
| No other change to `phase`, `act`, `exposure`, rules | Keeps the 207 tests |

### 4.3 The bridge (`src/state/desktopBridge.ts`, agent C, one file)

`startDesktopBridge(): () => void`, called once from `main.tsx` (A). It subscribes to `useGame` and does, once per animation frame and not while `locked`:

| Job | How |
|---|---|
| Sign-in | When `phase` goes from `signin` to `desk`: close `mail` and `browser`, open `desk` and `chat`, focus `desk`, `setPage('home')`, and after 1.2 s `deliverNote('nd06')` (banner Chat / R. (deactivated) / "handoff-notes.txt, 1 file"). `deliverNote` ignores the second call, so R.'s file is delivered once. `?act=N` jumps deliver it silently |
| Page from phase | `public -> home`, `hr -> hr`, `signin -> signin`, `desk -> home` (the Browser opens on the home page during the shift), `ending` per ending (Missing `team`, Home `send`, Dead Air `archive`) |
| Retry | `deskCode` goes up: `resetForShift()` |
| New shift | `phase` goes to `public` from `ending`: `resetAll()` |
| Notes | Builds `NoteSignals`, calls `notesDue(signals, new Set(Object.keys(notes)))`, `deliverNote(id)` for each. nd06 is never in the result. nd07 is delivered at sign-in of desk code 8 and later, with its banner |
| Ending | When `phase` becomes `ending`: close every window except `browser` after 2.5 s of silence (the ending page waits for the same delay today) |

### 4.4 Pure helpers

`src/state/format.ts` (contract): `formatClock`, `listeners` (moved out of `TopBar.tsx`; `TopBar.tsx` re-exports them until B deletes it), `menuClockMin(shift, exposure)` and `preludeClock(elapsedMs)`.

```ts
export const menuClockMin = (shift: number, exposure: number): number =>
  exposure <= 1 ? shift : exposure === 2 ? Math.min(shift + 7, 225) : 225;
export const preludeClock = (elapsedMs: number): string => `00:${String(Math.min(59, 52 + Math.floor(elapsedMs / 20_000))).padStart(2, '0')}`;
```

`src/state/ticker.ts` (contract): `startTicker(): () => void`. The first caller starts the one rAF loop that calls `useGame.getState().tick(dt)`; later callers only add a reference. `Desk.tsx` today and `Desktop.tsx` later both call it, so a merge in between never ticks twice.

## 5. R.'s file, in one place

| Event | Result |
|---|---|
| First press on the chat card | 0.9 s download (instant under reduced motion), record exists, `openNote('nd06')`: `opens = 1`, Notes opens, no rule lost |
| Close Notes | `closes = 1` |
| Open again from the chat card, Downloads, or a banner | `opens = 2`, R7 missing |
| Close, open again | `opens = 3`, R4 missing. R8 and R9 never go |
| Close the third time | Chat message becomes "This message was deleted."; file leaves Downloads and sits in Trash with 0 KB; opens as an empty page; cannot be restored |
| Press the card again while R.'s page is on screen | Nothing (no count) |
| Open another file while R.'s page is on screen | Refused: "Not now." A note banner then points to Files |

`HandoffDoc.tsx` (B) uses `handoffMissing(handoff.opens)`; the old `notesMissing` and `NOTES_OPENS` are deleted with the Desk panel code.

## 6. Era tokens move to the root

| Today | v7 |
|---|---|
| `<div className="desk" data-surface="desk" data-era data-glitch>` | `<div className="desktop" data-desktop data-era data-glitch>` in `Desktop.tsx` (A). The Desk window body keeps `data-surface="desk"` (B) |
| `src/desk/era.css`: token blocks `.desk[data-era="n"] { --color-... }` | Token blocks move to `src/shell/era.css` (A) as `.desktop[data-era="n"]`, plus rules for `.menubar`, `.dock`, `.wallpaper`, `.wframe`, `.banner`. B deletes those blocks from its copy |
| `src/desk/era.css`: rules for `.desk-*`, `.pub-*` classes | Stay in `src/desk/era.css` (B), selectors `.desktop[data-era="n"] .desk-...`, using tokens only. B owns every class it creates, A owns every class A creates |
| Era break (650 ms) in `Desk.tsx` | `useEraBreak` in `Desktop.tsx` (A), same `ERA_GLITCH_MS`; none under reduced motion |
| Era 3 heading crush filter in `Desk.tsx` | `Desktop.tsx` (A) |
| `.desk-top__onair`, `html[data-vu]`, `html[data-echo]` rules in `src/effects/effects.css` | A renames them to `.desk-onair` (in the Desk header) and points the desk shake at `.window-layer` |

Dock era variants (A): era 1 flat strip; era 2 text row (`1 Mail  2 Browser ...`); era 3 hides Mail and Browser (`opacity: 0`, back on `:hover`, `:focus-visible`, and under the spotlight mask). Files and Trash never hide. Item order and `tabindex` never change. Wallpaper: one element with a gradient per era; era 3 adds one inline SVG of a lit window.

`--noise` is written in steps of 0.1 (A, `useNoise`). Pointer vars are written only on the element under the pointer.

### 6.1 Motion that decays with the era, and scene B

Player-facing table: `docs/game-design.md` 9.2a and 9.2b. How it is built:

| Part | Where | How |
|---|---|---|
| Durations | `src/shell/motion.ts` | `WINDOW_MOTION` per era (`openDelay`, `open`, `close`), `PRESS_MS`, `PAGE_MS`, `IGNORE_EVERY` 5, `JITTER_EVERY` 3. The frame writes them to CSS as `--mo-open`, `--mo-delay`, `--mo-close`, so the closing state and the keyframes agree |
| Keyframes | `src/shell/motion.css` (after `era.css`) | Selectors `.desktop[data-era="n"] .wframe[data-motion="open" or "close"]`; Dock `[data-press]`; Browser `[data-changing]`. Tokens and `--ease` only; no library |
| Closing state | `WindowFrame.tsx` | When `open` loses the id, the frame keeps rendering with `data-motion="close"`, `inert` and `aria-hidden` until the close time passes. Era 1 and reduced motion skip it. Reopening during the close switches to `open`. The store is unchanged: `open` and `z` drop the id at once, so focus return, Escape and the refusals work as before |
| Era 0 origin | `WindowFrame.tsx` | A layout effect sets `transform-origin` toward the Dock icon on each open and close |
| Focus jitter | `WindowFrame.tsx` | Era 3, not reduced: every third time a frame becomes top, `data-jitter` for 50 ms |
| Ignored press | `Dock.tsx`, `motion.ts` | `ignoredPress()` counts eligible presses in a module counter (per session). Eligible: era 3, not reduced, `useGame.locked` false, item is not Desk or Chat. Every 5th is dropped. Ineligible presses do not count |
| Page change | `BrowserApp.tsx` | `data-changing` for `PAGE_MS[era]` after the page value changes (not on first show, not reduced) |
| Reduced motion | all of the above | `useReducedMotion` stops the states from being set, and a `@media (prefers-reduced-motion)` guard in `motion.css` removes what is left |
| Scene B trigger | `desktopBridge.ts` | `prevExposure` is set on every run and on every phase change, so a sign-in or `?act` jump is never a rise. When `phase === 'desk'`, `sceneBDone` is false and exposure goes from 1 or 2 to 3 or more, it calls `openWindow('browser2')` and sets `sceneBDone`. A new desk code and a new shift reset `sceneBDone`. `browser2` is allowed only while `phase === 'desk'` |
| Scene B focus | `Desktop.tsx` (`useSceneBFocus`) | When `browser2` joins `open`, focus its frame once unless an input, textarea, select or editable element has focus |
| Scene B page | `src/apps/DetailsPage.tsx`, `SITE.confirmedStamp`, `PERSONA_FIELDS` | Read only. Name and cat come from `useGame.persona`; the other rows are the persona field values |
| Layout | `src/shell/layout.ts` | `browser2` in both `LAYOUT` sets: x 66, y 6, w 31, h 86, over the Chat and Notes column. The Desk window ends at 64%, so the letter is never covered (a test compares the two rects). `DetailsPage` rows are compact so the stamp shows without scrolling at 1366x768 and 1440x900 |
| Dock | `Dock.tsx` | `dockIdFor('browser2')` is `browser`. The Browser item has `data-count="2"` and a second dot while both are open |

## 7. Predecessor notes: data and rules

### 7.1 Data shape (`src/data/notes.ts`; contract writes types and metadata with `lines: []`; C fills the copy from `docs/game-design.md` section 8 and owns the file afterwards)

```ts
export type NoteTrigger =
  | { kind: 'signin' }
  | { kind: 'clock'; min: number }                                  // minutes after 01:00
  | { kind: 'count'; signal: 'deadAir' | 'loud' | 'echo' | 'flood' | 'wrongAired' | 'scrollUp'; atLeast: number }
  | { kind: 'exposure'; atLeast: number }
  | { kind: 'deskCode'; atLeast: number };

export interface Note {
  id: NoteId;
  author: { code: string; name: string };      // { code: 'ND-01', name: 'M.' }; nd07: { code: 'ND-07', name: 'ND-07' }
  forCode: string;                              // 'ND-02'; nd07: 'the next desk'
  place: NotePlace;
  file: string;                                 // 'handoff-ND-02.txt'; mail uses subject
  subject?: string;                             // mail only
  changed: '04:44' | '04:45';
  triggers: NoteTrigger[];                      // any one is enough
  banner: Omit<Banner, 'id'> | null;
  lines: LetterLine[];                          // { id, text, hidden? }; at most one hidden per note
}
export const NOTES: Note[];                     // order: nd06, nd01, nd05, nd02, nd03, nd04, nd07
```

| Id | Author | Triggers | Place |
|---|---|---|---|
| nd06 | R. | `signin` (delivered by the bridge only) | chat |
| nd01 | M. | `exposure >= 2`, `clock 75` (02:15) | mail |
| nd05 | K. | `count loud >= 1`, `count echo >= 1`, `clock 95` (02:35) | chat |
| nd02 | J. | `count flood >= 1`, `count wrongAired >= 1`, `clock 110` (02:50) | downloads |
| nd03 | S. | `exposure >= 1`, `clock 118` (02:58) | downloads |
| nd04 | D. | `count scrollUp >= 2`, `clock 160` (03:40) | trash |
| nd07 | ND-07 | `deskCode >= 8` | downloads |

### 7.2 Pure function (`src/state/notes.ts`, contract, implemented)

```ts
export interface NoteSignals {
  phase: Phase; clock: number; exposure: number; deskCode: number;
  deadAir: number; loud: number; echo: number; flood: number; wrongAired: number; scrollUp: number;
}
export function triggerMet(t: NoteTrigger, s: NoteSignals): boolean;
/** Ids that become due now: phase is 'desk', not in `unlocked`, some trigger met. nd06 is never returned. Sorted in NOTES order. */
export function notesDue(s: NoteSignals, unlocked: ReadonlySet<NoteId>): NoteId[];
```

Signal sources (bridge): `deadAir = log.deadAirCount`, `loud = log.noiseEvents`, `echo = echoes`, `flood = floodCount`, `wrongAired = contam.length`, `scrollUp = scrollUps`, `deskCode = deskCode`.

### 7.3 Property tests (`tests/state/notes.property.test.ts`, fast-check, contract)

| # | Property |
|---|---|
| N1 | Monotone: if every counter and the clock of s2 are at least those of s1 (same phase and deskCode), `notesDue(s2, {})` contains `notesDue(s1, {})` |
| N2 | Fallback: when `clock >= 160`, `phase === 'desk'` and `deskCode < 8`, nd01 to nd05 are all due (nd06 is not) |
| N3 | `phase !== 'desk'` gives `[]` |
| N4 | No id in `unlocked` is returned; applying the result twice returns `[]` the second time |
| N5 | Quiet start: `clock < 75`, all counters 0, exposure 0, deskCode 7: nothing is due |
| N6 | nd07 is due exactly when `deskCode >= 8` (in the desk phase), whatever the counters |
| N7 | Event beats clock: each count trigger at 1 with `clock 0` makes its note due. Exposure 1 makes nd03 due; exposure 2 makes nd01 and nd03 due |
| N8 | Sorted in NOTES order, no duplicates, nd06 never present |
| M1 | `menuClockMin` equals the shift clock for exposure 0 and 1, is never below it, never above 225, and is non-decreasing in both arguments |
| M2 | `preludeClock` is non-decreasing and never past `00:59` |

Content tests (C, `tests/content/content.test.ts`): no note contains `!`, a banned word (player, level, game, retry, click, save, exposure, quota, segment, act) or a persona name; at most one hidden line per note; nd01 to nd05 each have a clock trigger of at most 215; **nd04's clock trigger is at least 10 shift minutes before 03:50 (at most 160)**; file names unique; author codes are ND-01 to ND-05 for nd01 to nd05, ND-06 for nd06 and ND-07 for nd07, and `forCode` is the next code for nd01 to nd05 and nd06 is for ND-07; nd01 to nd05 end with the line "Last changed 04:45" in their metadata (`changed`) and the matching Team log ends with `04:45 File changed.`; no note repeats a rule number.

## 8. Judge and test paths

| Path | Windows | Notes |
|---|---|---|
| none | `mail` only (offer email) | Dock Mail badge 1; Desk, Chat, Notes, Files, Trash dimmed and not openable; prelude clock |
| `?press=1` | `desk`, `chat`; the Desk frame takes focus once when it opens (`useFocusDeskOnce` in `Desktop.tsx`, only if focus is on the page body); nothing else | `setPersona(default)` then `signIn()`; the bridge opens the windows and delivers nd06 after 1.2 s. No sound card. Dock fully lit. If the Browser is opened it shows `home`. If Mail is opened the offer email has "Open the staff portal" as plain text |
| `?act=N&exposure=N` | Same as `?press=1` | `jumpTo`; due notes delivered silently (badges); era from exposure; scene B does not open (a jump is not a rise) |

`initFromUrl` stays in `src/state/url.ts` (C) and only sets game state; the bridge reacts to the phase change, so URL code does not import `useDesktop`. `tests/shell/judge.test.tsx` (A) checks all three rows, the Dock dimming before sign-in, the Browser home page, and the plain-text Mail line.

## 9. Test plan

### 9.1 Existing tests that change

| File | Change | Owner |
|---|---|---|
| `tests/state/url.test.ts` | Unchanged (game state only); window assertions are in `judge.test.tsx` | C |
| `tests/state/store.test.ts`, `v6store.test.ts` | New `scrollUps` and `noteScrollBack` | C |
| `tests/desk/desk.test.tsx` | Top bar items are not in the Desk; shift clock is in the Desk header (`shift-clock`) | B |
| `tests/desk/listeners.test.tsx` | Deleted. `listeners` is tested in `tests/state/format.test.ts`; the Desk header shows it (tests/desk/radio.test.tsx) | B |
| `tests/desk/panels.test.tsx` | Staff tab and notes-panel tests removed; notes tests move to `tests/apps/notes.test.tsx` | B |
| `tests/desk/contamination.test.tsx` | Staff rows become Team page rows in the Browser | B |
| `tests/desk/era.test.tsx` | Selectors move to `[data-desktop][data-era]`; add menu bar, Dock and wallpaper tokens per era | A |
| `tests/effects/flood.test.tsx` | Capture root `[data-desktop]`; menu bar and Dock fill; banner layer skipped; node cap test (below) | A |
| `tests/effects/noise.test.tsx`, `echo.test.tsx` | ON AIR and meter selectors point at the Desk header; `--noise` steps of 0.1 | A |
| `tests/endings/endings.test.tsx` | Endings render inside the Browser after the silence; windows close first | B |
| `tests/public/public.test.tsx`, `offer.test.tsx` | `PublicSite` becomes Mail (offer) and Browser pages. Same copy assertions, new containers | B |
| `tests/a11y/a11y.test.tsx` | Axe on the whole `App` in each era, with every window open; Dock keyboard | A |
| `tests/audio/audio.test.tsx` | The toggle is a speaker icon in the menu bar | A |
| `tests/smoke.test.ts` | Renders `App`; unchanged expectations | A |
| `tests/content/content.test.ts` | Notes lint (7.3); Canal Row letter; `Need one more.`; `staff` kind removed; Team logs end `04:45 File changed.` | C |
| `tests/sim/balance.test.ts` | No change expected. Run to confirm | C |

### 9.2 New tests

| File | Covers | Owner |
|---|---|---|
| `tests/state/notes.property.test.ts` | N1 to N8 | Parent (contract) |
| `tests/state/format.test.ts` | M1, M2, `formatClock(225) === '04:45'`, `listeners` | Parent (contract) |
| `tests/state/desktop.test.ts` | W1: open rules by phase, `z` stays a permutation of `open`, Desk never closes, Chat refuses at era >= 2, covered windows. H1: opens and closes give missing `[]`, `[R7]`, `[R7,R4]`; R8 and R9 never missing; third close moves nd06 to trash with `empty`; further opens do not count; 300 ms debounce; refusal while R.'s page is shown. B1: `deliverNote` once. B2: banner dropped at `act >= 3` except Directory. B3: queue length 3, `dismissBanner` | Parent (contract) |
| `tests/state/ticker.test.ts` | Two `startTicker()` calls tick once per frame | Parent (contract) |
| `tests/state/desktopBridge.test.ts` | Sign-in opens Desk and Chat once; nd06 delivered once; retry keeps notes and handoff; newShift resets; notes delivered by signals; page per phase; nothing delivered while `locked` | C |
| `tests/shell/dock.test.tsx` | Roving tabindex, arrows, Enter opens and focuses, identical order in all four eras, dimmed items before sign-in, Files and Trash visible in era 3, badges, dots | A |
| `tests/shell/windows.test.tsx` | Fixed DOM order, z-order, `focus-within` raises, covered windows `inert`, Escape closes and returns focus, "Not now." announced | A |
| `tests/shell/banner.test.tsx` | One at a time, no focus change, waits while `locked`, 10 s under reduced motion, Directory shown in Act 3 | A |
| `tests/shell/judge.test.tsx` | Section 8 | A |
| `tests/effects/floodNodes.test.tsx` | With Desk, Chat, Notes and Browser (Archive) open, the flood text node count is at most 2,500; if it is over, only three windows are cloned | A |
| `tests/apps/files.test.tsx` | Downloads and Trash lists, empty states, nd04 in Trash, nd06 moves on the third close and opens empty, nd07 present | B |
| `tests/apps/notes.test.tsx` | Every open path counts once; closing the window counts; another file refused while R.'s is shown; R7 then R4 missing; hidden line under the spotlight; "No file." | B |
| `tests/apps/browser.test.tsx` | Address bar per page; Team link only after details are confirmed; home page during the shift; Team lists six Missing plus colleagues once gone | B |
| `tests/apps/mail.test.tsx` | Offer copy; link during Act 0, plain text during the shift; M.'s mail | B |

Manual (qa-player): one run per ending in a real browser; reduced motion run; keyboard-only run to the first ON AIR; a run that reads a note while R.'s page is open (must refuse, not lose a rule); era screenshots at four exposures for every window; 60 fps check with Desk, Chat, Notes and Browser open.

## 10. Risks

| Risk | Likelihood | Effect | Mitigation |
|---|---|---|---|
| Look-alike of a real OS in the video | Medium | Devpost trademark rule | Grey round buttons, own logo and icons, blur only on the menu bar and Dock in the first era, system fonts. Look at the final video frame by frame |
| `?press=1` breaks | Low | Judges cannot reach the game | `judge.test.tsx`; manual check in a private window |
| Flood clone too heavy | Medium | Frame drops during the lock | Node cap test with the window list in 9.2; fall back to cloning three windows |
| Spotlight position wrong inside windows | Medium | Hidden lines fail to show | `usePointerVars` is element-relative; a test in an offset window |
| Era CSS rename misses a selector | Medium | A window stays modern | Move, do not copy; grep `\.desk\[data-era` is empty at merge; era screenshot per window |
| Contrast fails for some era and window pair | Medium | Axe failure | Axe loops eras and windows |
| Notes arrive during a flood | Medium | Banner hidden | `BannerHost` waits on `useGame.locked`; test |
| Retry shows the same banners again | Low | Noise | `deliverNote` ignores existing records |
| R.'s file counted twice (card and banner in one frame) | Medium | A rule lost too early | One counter in `openNote`; 300 ms debounce; test |
| A banner or a second file burns R.'s third close | Medium | Core rules lost | Only closing the Notes window counts; other files are refused while R.'s is shown; qa-player path |
| Banner density in Act 3 | Medium | Queue full for the whole act | Act 3 gives a badge only for notes and file moves; S. moved to 02:58 |
| Focus lands in a covered window | Medium | Keyboard users lose focus | `focus-within` raises; covered windows `inert`; test |
| The 04:45 menu clock reads as a bug | Medium | Judge confusion | M.'s note on exposure 2; Desk header always says "Shift HH:MM" |
| Public pages assume a full page (`window.scrollTo`) | High | Broken pages in a window | Scroll container in Browser; B tests |
| Small screens | Medium | Overlap | Below 1100 px show only the Desk window and the best-on-desktop note |
| Two stores drift | Medium | Wrong windows after retry | One bridge file; bridge tests |
| Two tick loops during the merge | Low | Clock runs double | `startTicker()` singleton in the contract |
| Schedule | Medium | Not finished | 00:00 check on 12/3; fallback is the live v6 build |

## 11. Work split: three agents in separate git worktrees

The parent writes the contract first. After it, no agent edits a file it does not own. Every file below has exactly one owner. All branches start from the contract commit on `main`. Merge order: C, then A, then B. Each agent runs its own tests and `npx tsc --noEmit`; the full `npm test` runs once at the end.

### 11.1 Contract (parent, then frozen; only the parent changes these)

| File | Content |
|---|---|
| `src/shell/layout.ts` | `WindowId`, `Rect`, `LAYOUT`, `SMALL_SCREEN_PX`, `coveredWindows` |
| `src/state/desktopTypes.ts` | `NoteId`, `NotePlace`, `BrowserPage`, `Folder`, `NoteRecord`, `Banner` (with `page`, `note`), `DesktopState` |
| `src/state/desktop.ts` | The real `useDesktop` and `handoffMissing` |
| `src/state/format.ts` | `formatClock`, `listeners`, `menuClockMin`, `preludeClock` |
| `src/state/ticker.ts` | `startTicker` |
| `src/state/notes.ts` | `NoteSignals`, `triggerMet`, `notesDue` |
| `src/data/chat.ts` (types only) | `ChatFrom` += `'K.'`; `ChatLine.file?: NoteId`; `ChatLine.time?: string`. C owns the file afterwards |
| `src/data/notes.ts` (types and metadata, `lines: []`) | `Note`, `NoteTrigger`, `NOTES`. C owns the file afterwards |
| Empty compiling stubs | `src/shell/{Desktop,MenuBar,Dock,WindowFrame,WindowLayer,BannerHost,Wallpaper,icons,useEraBreak}.tsx` (A), `src/apps/{MailApp,BrowserApp,TeamPage,FilesApp,NotesApp}.tsx` (B), `src/state/desktopBridge.ts` with `startDesktopBridge` (C). Each stub exports its final name and returns null or a no-op |
| Tests | `tests/state/{desktop,format,notes.property,ticker}.test.ts` |
| `docs/v7-briefs/*` | The three agent briefs (separate docs PR, after the contract) |

### 11.2 Ownership of every file

| Owner | Files |
|---|---|
| Parent | Section 11.1 until merged; then `docs/**` and `.kiro/**` edits listed in section 13 are done by the owner of the code they describe |
| A shell | `src/shell/**` (except `layout.ts`), `src/shell/era.css`, `src/shell/shell.css`, `src/App.tsx`, `src/main.tsx`, `src/ui/{tokens,base}.css`, `src/ui/TokenPreview.tsx`, `src/effects/**`, `src/audio/**`, `src/desk/SoundPrompt.tsx`, `tests/shell/**`, `tests/effects/**`, `tests/audio/**`, `tests/a11y/**`, `tests/desk/era.test.tsx`, `tests/smoke.test.ts` |
| B apps | `src/apps/**`, `src/desk/{Desk,Chat,HandoffDoc,Inbox,LetterView,Slot,labels}.ts(x)`, `src/desk/{desk.css,era.css}`, `src/public/**`, `src/endings/**`, `src/ui/{Wordmark,NightWindow}.tsx`, `src/data/{offer,endings,handoff,site}.ts`, `tests/apps/**`, `tests/public/**`, `tests/endings/**`, `tests/desk/{desk,panels,contamination,inbox}.test.tsx`. B deletes `src/desk/{TopBar,StaffTab,scrollBack}.ts(x)` and `tests/desk/listeners.test.tsx` |
| C state and content | `src/state/{store,rules,chatFeed,era,ladder,persist,schedule,types,url,desktopBridge}.ts`, `src/data/{notes,chat,letters,staff,ladder,types,contamination,persona,lookup,fill,timings}.ts`, `scripts/**`, `tests/state/**` (except the four contract tests), `tests/content/**`, `tests/sim/**` |

### 11.3 Agent A: shell (about 8.25 h)

Desktop root, MenuBar (SoundToggle, MenuClock), Dock (dimming, badges, dots, era variants), WindowFrame and WindowLayer (focus-within, covered inert, Escape, F6, "Not now."), BannerHost, SoundPrompt sheet, Wallpaper, icons, era CSS for the root, flood root and effects selectors, `useNoise` quantisation, a11y and judge tests. `main.tsx` calls `startDesktopBridge()`. `Desktop.tsx` calls `startTicker()`.

### 11.4 Agent B: apps and desk (about 9 h)

MailApp, BrowserApp (address bar, pages, Team page, home during the shift), FilesApp, NotesApp and NoteView, Chat `FileCard` for ChatLine.file, Desk slimmed (shift clock header "Shift HH:MM", no top bar, no panels, `startTicker()` instead of its own loop), Inbox calls `noteScrollBack`, ending pages inside the Browser, `.desk-*` and `.pub-*` era rules, deletions listed above.

### 11.5 Agent C: state, content, bridge (about 5 h)

`desktopBridge.ts`, `scrollUps`, `newShift` and `retry` behaviour, all note copy in `notes.ts`, K.'s and R.'s chat file lines, `Need one more.` in `chat.ts` (today `'Need one more!'`), Canal Row letter (`A2-lastshift`: sender `Anonymous`, `kind: 'wrong'`, `rules: ['R2']`; line 2 "It is the same at the desk, I think. The lamp, the chair, the mic." keeps R2 true; last line "I only wanted someone to know it is lit."; remove `'staff'` from `LetterKind`), Team logs end `04:45 File changed.`, content lint, balance run.

### 11.6 Order, size and schedule

| Step | Who | Hours | Starts after |
|---|---|---|---|
| 0 | Parent: contract commit and briefs | 3 | now |
| 1 | A, B, C in parallel | 8.25, 9, 5 | step 0 |
| 2 | Parent: merge C, A, B; fix seams; `npm test`, build | 2.5 | step 1 |
| 3 | qa-player runs, era screenshots, reduced motion, 60 fps | 1.75 | step 2 |
| After freeze | `.kiro` rewrite (section 13) | 1.5 | 12/3 18:00 |

Task total about 31 agent-hours. Critical path: contract 3 + agent B 9 + integration 2.5 = 14.5 h.

| When (KST) | What |
|---|---|
| 12/2 20:00 | Contract merged and briefs ready; agents start |
| 12/3 00:00 | Mid-check: A and B each push a branch where Desk and Chat run inside window frames. If not, fall back to the live v6 build and stop v7 |
| 12/3 morning | Step 2 and 3 |
| 12/3 18:00 | Feature freeze. Bug fixes only |
| 12/3 evening to 12/4 | Video, Devpost text, `.kiro` rewrite, final check of `?press=1` in a private window |
| 12/4 20:00 | Submit |

## 12. Names every agent uses

| Thing | Name |
|---|---|
| Root | `<div className="desktop" data-desktop data-era data-glitch>` |
| Test ids | `shift-clock` (Desk header), `menu-clock`, `vu`, `onair`, `listeners`, `dock`, `dock-<id>`, `window-<id>`, `banner`, `wallpaper`, `file-<noteId>` |
| Window roles | `role="region"` with `aria-label` "Desk", "Chat", "Notes", "Mail", "Files", "Browser" (the second Browser: "Browser - Staff portal") |
| Motion attributes | `data-motion="open" or "close"` and `data-jitter` on `.wframe`; `data-press` and `data-count` on `.dock__item`; `data-changing` on `.browser` |
| Dock item ids | `mail browser desk chat notes files trash` |
| CSS prefixes | `menubar__`, `dock__`, `wframe__`, `banner__` (A); `files__`, `browser__`, `mailapp__`, `notesapp__`, `desk-`, `pub-` (B) |
| Era | attribute `data-era="0..3"` on `.desktop` only |

## 13. `.kiro` files to rewrite during implementation

Do not touch them now. Each is rewritten in full (no appended history) by the agent that owns the area, after the freeze or in that agent's PR.

### Steering

| File | What changes |
|---|---|
| `.kiro/steering/product.md` | Concept, Pressures, Arc, Endings and Decisions rewritten for the desktop frame: one fictional workstation, six apps, predecessor notes, era decay on the whole desktop, `?press=1` meaning. Points at `docs/game-design.md` (v7) |
| `.kiro/steering/copy.md` | Add: desktop words allowed (window, file, folder, trash, download, mail); banner copy rule (app, sender, one line, no explanation); notes voice (written to one person, repeat one fact from the author's log, never "I worked here"); remove "Former staff write as listeners" (they now speak only in notes); banned-word list unchanged |
| `.kiro/steering/structure.md` | New tree: `src/shell/`, `src/apps/`, `src/state/{desktop,desktopBridge,notes,format,ticker}.ts`, `src/data/notes.ts`; remove TopBar, StaffTab, `scrollBack.ts`; ids `nd01..nd07`; spec list gains `desktop` |
| `.kiro/steering/tech.md` | Add: no drag or resize, blur only on the menu bar and Dock in the first era, `useDesktop` is separate from `useGame` and reads it, one bridge file, the flood captures `[data-desktop]`, `startTicker` is the only rAF loop |

### Specs (each has `requirements.md`, `design.md`, `tasks.md`)

| Spec | What changes |
|---|---|
| `.kiro/specs/desk` | R1 layout (Desk window, no top bar, no Staff tab, shift clock in the header); R19 to R21 (R.'s file: Downloads and Trash path, one counter, other files refused while it is shown); R22 to R25 chat plus K.'s file; tasks 1, 7, 8, 14 replaced |
| `.kiro/specs/public-site` | Pages become Browser pages with an address bar; offer email becomes the Mail app; Team page and Team link rule; sign-in page and sound sheet; Browser opens on home during the shift |
| `.kiro/specs/game-state` | Add `scrollUps`; note signals and `notesDue` with N1 to N8; `menuClockMin`; `retry` keeps notes; the bridge; exposure shows three ways |
| `.kiro/specs/text-effects` | Flood captures the desktop root; echo and VU target the Desk header; spotlight works in any window and in Notes; `--noise` steps |
| `.kiro/specs/audio` | The toggle is in the menu bar; sound card is a sheet; stings unchanged |
| `.kiro/specs/endings` | Endings render in the Browser after the silence and after windows close; the era stays; "Missing" flips ND-07 on the Team page |
| `.kiro/specs/desktop` (new) | Shell: menu bar, Dock, windows, banners, era on the whole desktop, notes arrival, judge paths, accessibility and performance limits from `docs/game-design.md` sections 15 and 16 |

Also check `.kiro/agents/*.json` (ui-builder, state-engineer, effects-audio, copywriter) for ownership lists that name `src/desk/TopBar.tsx` or `src/desk/era.css`, and `.kiro/hooks/content-lint.kiro.hook` for the data paths it watches (add `src/data/notes.ts`).
