# Spec: endings -- requirements (EARS)

Source: docs/game-design.md v7, sections 11 and 12. Code: `src/endings/EndingScreen.tsx`, `src/data/endings.ts`.

R1. When the ending is Missing, the system shall show the aired letter being read (the 4B letter or the exposure-5 letter), then, after the silence, the Team page in the Browser with this desk's row changed from On shift to Missing.
R2. When the ending is Home, the system shall fade to silence, then show the "Send a letter" page in the Browser with: "Thanks for your letter, {name}. We'll read it tomorrow night. Tell {cat} goodnight."
R3. When the ending is Dead Air, the system shall stay silent, then show the Archive page in the Browser with a transcript ending "04:44 -- [dead air]" and "04:45 -- [listener count: 1]". 12 s after the Archive appears, the system shall add one line to tonight's transcript: "04:46 -- Letter from the desk: \"Good morning, {name}.\"" with the persona name filled (fade in; no fade under reduced motion).
R4. The Missing ending shall offer an in-world way to continue: "ND-0{n+1} sign in". It shall start retry (game-state R17).
R5. The Home and Dead Air endings shall offer "Start a new shift", which clears persona and log, resets the desktop and returns to the Mail window with the offer email.
R6. At an ending the system shall close every window except the Browser after 2.5 s of silence. The desktop shall stay in its last era.
R7. The system shall keep all ending text in `src/data/endings.ts`.
R8. Where the name or cat name is empty, the system shall use the defaults.
R9. Ending pages shall follow copy.md; no ending shall explain what happened.
