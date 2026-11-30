# Spec: endings -- requirements (EARS)

Source: docs/game-design.md v5, "Endings", "Retry".

R1. When the ending is Missing, the system shall show the aired letter being read (the 4B letter or the exposure-5 letter), then the HR Staff tab with the current desk code changed to Missing.
R2. When the ending is Home, the system shall fade to silence, then show the public "Send a letter" page with: "Thanks for your letter, {name}. We'll read it tomorrow night. Tell {cat} goodnight."
R3. When the ending is Dead Air, the system shall stay silent, then show the public archive transcript ending "04:44 -- [dead air]" and "04:45 -- [listener count: 1]".
R4. The Missing ending shall offer an in-world way to continue: "ND-0{n+1} sign in". It shall start retry (game-state R17).
R5. The Home and Dead Air endings shall offer "Start a new shift", which clears persona and log and returns to the public homepage.
R6. The system shall keep all ending text in `src/data/endings.ts`.
R7. Where the name or cat name is empty, the system shall use the defaults.
R8. Ending pages shall follow copy.md; no ending shall explain what happened.
