# Spec: apps (Mail, Browser, Files, Notes, Team page) -- requirements (EARS)

Source: docs/game-design.md v7, sections 3.6, 7, 8, 11. Code: `src/apps/`, `src/public/pages.tsx`, `src/endings/EndingScreen.tsx`.

## Mail
R1. The Mail window shall read as a webmail client: a top bar with a search field and an account circle, a rail (Compose, Inbox with unread count, Starred, Sent, Drafts, Trash), a message list and a reading view. The list shall show the offer email and, once M.'s note has arrived, a second row from "M. (deactivated)" with the subject "For J.". Unread rows shall be bold. Opening M.'s row shall mark it seen. Compose, Reply, Forward and search shall do nothing.
R2. The offer email shall show the sender name and address, "to me" and the time, the body from `src/data/offer.ts` with `{desk}` filled, and two actions: "Open the staff portal" and "Visit the station site first".
R3. Before the desk opens, "Open the staff portal" shall be a button that opens the Browser on the staff portal. While the desk is open it shall be plain text.
R4. The Mail unread count shall be 1 before the desk opens, plus one for unread mail from M.

## Browser
R5. The Browser shall show a read-only address bar and one page: Home, Archive, Send a letter, Staff portal, Team, or Sign in. The page shall be `useDesktop.page`. Each page shall have its own address text.
R6. During the shift the Browser shall open on Home. The site menu (Home, Archive, Send a letter) shall move between the public pages. Pages shall scroll inside the Browser, not the page.
R7. At an ending the Browser shall show the ending page (Missing: Team; Home: Send a letter; Dead Air: Archive) with the ending text.
R8. The Browser shall never send anything. Send a letter shall show "Thanks for your letter. We read every one, usually the same night."

## Files
R9. Files shall show two folders, Downloads and Trash. Downloads lists Name, Where from, Added. Trash lists Name and Deleted. Empty folders read "No files." and "Empty."
R10. A note shall be listed in Downloads or Trash by its place. R.'s file shall be listed in Downloads once it has been opened, and in Trash with "0 KB" once it is deleted.
R11. Pressing a row shall open that note in Notes. If R.'s page is on screen the press shall answer "Not now." and open nothing.
R12. Trash shall hold D.'s note from when it arrives, and R.'s file after the third close.

## Notes
R13. Notes shall show one file. With nothing open it shall read "No file." There shall be no list inside Notes.
R14. R.'s page shall show the handoff document. The second open shall hide R7 and the third open shall hide R4. R8 and R9 shall never be hidden. After deletion the page shall be empty.
R15. A predecessor note shall show its file name, its lines (at most one hidden line, shown only under the spotlight or on focus), and "Last changed" with its time.
R16. The title bar shall show the file name, or "No file."

## R.'s file
R17. R.'s file shall arrive in Chat as the card "handoff-notes.txt". The first press shall show "Downloading..." for 0.9 s (instant under reduced motion), put the file in Downloads and open it in Notes.
R18. Each open from the card, from Downloads or from a banner shall count once, but not while R.'s page is already shown, and not twice within 300 ms.
R19. Only closing the Notes window while R.'s page is shown shall count as a close. Opening another file shall be refused while R.'s page is shown.
R20. After the third close the Chat card shall read "This message was deleted.", the file shall move to Trash as an empty 0 KB file, and a Trash banner shall show in Acts 1 and 2. It shall not be restorable.

## Team page
R21. The Team page shall show a shift roster: a bar from 01:00 to 04:44 for each of ND-01 to ND-06 on a 01:00 to 05:00 axis, with one cut drawn at 04:45 that every bar meets. Below it (above it on the Missing ending) the table shall list ND-01 to ND-06 as Missing, each with a log of times and actions (no explanations), and this desk's code as "On shift". Dana (PR-02) and Theo (EN-01) shall be added once they are deactivated.
R22. The Team link shall appear in the staff portal once every persona field is confirmed. During the shift the Team page shall be reached from the site.
R23. In the Missing ending this desk's row shall change from "On shift" to "Missing" and the next desk code shall be offered.

## Staff portal and sign-in
R24. The staff portal shall show each persona field from `src/data/persona.ts` with its own Confirm control. Name and cat shall be editable (1 to 20 characters). Continue shall be enabled when every field is confirmed.
R25. Sign in shall show the desk code prefilled and start Act 1. Persona values shall stay in memory and localStorage.
R25a. When a shift ends, localStorage `deadair.last` shall keep the ending and desk code. On a later visit the offer email reads as a follow-up ("Re: Your first night shift", sent 23:52, details already confirmed, one line about the last night desk by ending). A first visit and `?press=1` show the original. Only `?forget=1` clears it; newShift and retry never do.
R26. All text on these pages shall follow copy.md.
