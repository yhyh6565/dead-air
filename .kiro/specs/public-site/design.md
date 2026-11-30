# Design: public-site

- Routing: one `phase` value in the store (`public` | `hr` | `signin` | `desk` | `ending`). No router library. The URL is read once at start for `press`, `act`, `exposure`.
- Pages in `src/public/`: `Home`, `Archive`, `SendLetter`, `HrPortal`, `SignIn`.
- Look: a calm, slightly dated station site. Uses the same tokens as the desk; no horror styling.
- `src/data/persona.ts`: `{ name, desk, address, commute, cat, coat, key, emergency, start }` with defaults. Each HR field is `{ id, label, value, editable }`.
- HrPortal keeps a `confirmed: Set<fieldId>`. Continue is enabled when all are confirmed. Editable fields are trimmed and limited to 1-20 chars.
- The commute map is a static SVG with Hale St and the station marked. No map library.
- Persona is saved with `store.setPersona()` which writes localStorage key `deadair.persona`.
- `SendLetter` is a form that never sends. On submit it shows "Thanks for your letter. We read every one, usually the same night." It is reused by the Home ending.
