// The overnight shift roster: one bar per former night desk on a 01:00 to 05:00 axis. Every bar stops at the same mark, 04:45.
// Drawn from the same STAFF data as the table below it. Desk codes are drawn by CSS (data-code) so the table stays their only text.
import { STAFF } from '../data/staff';
import { SITE } from '../data/site';

const START = 60; // 01:00 in minutes
const SPAN = 240; // 01:00 to 05:00
const minutes = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  return (h ?? 0) * 60 + (m ?? 0);
};
/** Position on the axis, 0 to 100. */
export const axisPct = (t: string) => ((minutes(t) - START) / SPAN) * 100;
export const SHIFT_END = '04:44';
export const CUT = '04:45';

const HOURS = ['01:00', '02:00', '03:00', '04:00', '05:00'];

export function Roster() {
  const rows = STAFF.filter((s) => /^ND-0[1-6]$/.test(s.code));
  const cut = axisPct(CUT);
  return (
    <figure className="roster" role="img" aria-label={`${SITE.rosterLabel}. Every shift ends at ${SITE.rosterCut}.`}>
      <figcaption className="roster__title">{SITE.rosterTitle}</figcaption>
      <div className="roster__grid" aria-hidden="true">
        <div className="roster__axis">
          {HOURS.map((h) => <span key={h} className="roster__hour" style={{ left: `${axisPct(h)}%` }}>{h}</span>)}
        </div>
        {rows.map((s) => (
          <div key={s.code} className="roster__row" data-code={s.code}>
            <div className="roster__track">
              <span className="roster__bar" data-end={SHIFT_END} style={{ width: `${axisPct(SHIFT_END)}%` }} />
              {s.log.filter((l) => l.at !== CUT).map((l, i) => <span key={i} className="roster__tick" style={{ left: `${axisPct(l.at)}%` }} />)}
            </div>
          </div>
        ))}
        <span className="roster__cut" data-at={CUT} style={{ left: `calc(var(--lab) + (100% - var(--lab) - var(--pad)) * ${cut / 100})` }}><span className="roster__cutlabel">{SITE.rosterCut}</span></span>
      </div>
    </figure>
  );
}
