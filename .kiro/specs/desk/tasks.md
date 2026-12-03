# Tasks: desk

- [x] 1. Desk window with the shift clock header, inbox and letter column. Test: `tests/desk/desk.test.tsx`.
- [x] 2. Letter data types and Act 1 letters (5). Test: content lint.
- [x] 3. LetterView with hidden line (no cue) and Approve/Reject. Test: `tests/desk/desk.test.tsx`; keyboard reaches both buttons.
- [x] 4. Slot with bar and refused Approve. Test: `tests/state/rules.test.ts` (game-state P4); shake shows.
- [x] 5. Inbox on air with CSS-variable scroll and handled edge. Test: `tests/desk/inbox.test.tsx`; wheel-up ignored and counted.
- [x] 6. Reduced-motion inbox. Test: `tests/desk/inbox.test.tsx`.
- [x] 7. R.'s page with comments on hover and focus (in Notes). Test: `tests/apps/notes.test.tsx`.
- [x] 8. Chat script player, file cards, messenger rooms with unread counts. Test: `tests/desk/desk.test.tsx`, `tests/desk/panels.test.tsx`, `tests/desk/chatRooms.test.tsx`.
- [x] 9. Act 3 name question. Test: reply with the name adds exposure; no reply costs nothing.
- [x] 10. Ladder insertion by exposure. Test: `tests/state/ladder.test.ts`.
- [x] 11. Acts 2-3 letter data. Test: content lint, all rules.
- [x] 12. Noise hook and mic meter. Test: `tests/effects/noise.test.tsx`; normal hover stays green; fast sweep reaches red after 1.5 s; amber first.
- [x] 13. Act 4 screen. Test: only Reject, Approve and Sign out are active.
- [x] 14. Colleague contamination in Chat. Test: `tests/desk/contamination.test.tsx`.
- [x] 16. Radio-software look: log rows with chips, slot back-timer, studio title and clock wheel. Test: `tests/desk/radio.test.tsx`.
- [x] 15. End-to-end by the qa-player agent. Test: one run reaches each ending.
- [x] Station state in the Desk header: ON AIR, listener count, mic meter (moved from the menu bar). Test: `tests/desk/radio.test.tsx`, `tests/shell/qafixes.test.tsx`, `tests/shell/menubar.test.tsx` (menu bar holds none of them).
