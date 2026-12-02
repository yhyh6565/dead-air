# Design: public-site

- Routing: `useGame.phase` (`public | hr | signin | desk | ending`) plus `useDesktop.page` (`home | archive | send | hr | team | signin`). No router library. The URL is read once at start for `press`, `act`, `exposure` (`src/state/url.ts`).
- The bridge sets `useDesktop.page` from the phase; the Browser sets it when the reader moves through the site menu or the portal.
- Pages are in `src/public/pages.tsx` and render inside `BrowserApp`: `HomePage`, `ArchivePage`, `SendPage`, `HrPage`, `SignInPage`. `Shell` gives them the same frame; `SiteMenu` (Home, Archive, Send a letter) shows during the shift and on the Team page.
- Look: a calm, slightly dated station site, from the desktop tokens so it ages with the desktop. No horror styling.
- `src/data/persona.ts`: `{ name, desk, address, commute, cat, coat, key, emergency, start }` with defaults. Each portal field is `{ id, label, value, editable }`.
- `HrPage` keeps the confirmed fields and the typed values in the Browser. Continue is enabled when all are confirmed. Editable fields are trimmed and limited to 1-20 characters. Continue calls `goTo('signin')`.
- The commute map is a static SVG with Hale St and the station marked.
- Persona is saved with `useGame.setPersona()`; `initPersist` writes localStorage key `deadair.persona`.
- `SendLetter` is a form that never sends. It shows "Thanks for your letter. We read every one, usually the same night." The Home ending reuses it.

## Tests
`tests/public/{public,offer}.test.tsx`, `tests/apps/browser.test.tsx`, `tests/state/{url,persist}.test.ts`.
