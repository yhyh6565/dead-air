// Radio-station chrome for the public site and the staff portal: the dial, the On air bar, the week grid, presenters,
// the studio line and the staff header. Inline SVG and CSS only; every colour is an era token.
import { useEffect, useSyncExternalStore } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { audio } from '../audio/engine';
import { SITE, studioLine } from '../data/site';
import { PERSONA_FIELDS } from '../data/persona';
import { Wordmark } from '../ui/Wordmark';

const DIAL_MIN = 88;
const DIAL_MAX = 108;
const FREQ = parseFloat(SITE.frequency);
export const dialPercent = (mhz: number) => ((mhz - DIAL_MIN) / (DIAL_MAX - DIAL_MIN)) * 100;

/** A small analogue tuning strip, 88 to 108. The needle sits on the station; in era 3 it drifts by itself (station.css). */
export function Dial() {
  const ticks = [];
  for (let f = DIAL_MIN; f <= DIAL_MAX; f += 0.5) {
    const major = Number.isInteger(f / 4) || f === DIAL_MAX;
    const mid = Number.isInteger(f);
    const x = dialPercent(f) * 3;
    ticks.push(<line key={f} x1={x} x2={x} y1={major ? 4 : mid ? 9 : 12} y2={16} stroke="currentColor" strokeWidth={major ? 1.4 : 1} />);
  }
  const labels = [88, 92, 96, 100, 104, 108];
  return (
    <div className="dial" role="img" aria-label={SITE.dialLabel}>
      <svg viewBox="-14 0 328 30" aria-hidden="true" focusable="false">
        {ticks}
        {labels.map((f) => (
          <text key={f} x={dialPercent(f) * 3} y={27} fontSize="8" textAnchor="middle" fill="currentColor">{f}</text>
        ))}
      </svg>
      <span className="dial__needle" style={{ left: `${((dialPercent(FREQ) * 3 + 14) / 328) * 100}%` }} />
    </div>
  );
}

/** The wordmark with its frequency and the dial. Replaces the plain brand bar on every public page. */
export function StationBar() {
  return (
    <div className="pub-brand pub-station">
      <div className="pub-station__id">
        <Wordmark />
        <span className="pub-freq">{SITE.frequency}</span>
        <span className="pub-brand__meta">{SITE.brandMeta}</span>
      </div>
      <Dial />
    </div>
  );
}

function StationMark() {
  return (
    <svg className="staffbar__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <circle cx="16" cy="16" r="4" fill="currentColor" />
      <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth="2.4" />
    </svg>
  );
}

/** Internal broadcast admin chrome for the HR, Team, details and sign-in pages. */
export function StaffHeader({ compact = false }: { compact?: boolean }) {
  const deskCode = useGame((g) => g.deskCode);
  return (
    <div className="staffbar" data-compact={compact ? 'true' : undefined} role="banner">
      <StationMark />
      <p className="staffbar__title">
        {SITE.station} <span aria-hidden="true">·</span> {SITE.staff.service} <span aria-hidden="true">·</span> {SITE.staff.room}
      </p>
      {!compact && <span className="staffbar__tag">{SITE.staff.internal} · ND-0{deskCode}</span>}
    </div>
  );
}

const subscribeSound = (f: () => void) => audio.onEnabledChange(f);

/** Listen live. Nothing plays before the shift. During it, only with sound on, and never by itself. */
export function OnAirNow() {
  const phase = useGame((g) => g.phase);
  const loud = useGame((g) => g.log.noiseEvents);
  const sound = useSyncExternalStore(subscribeSound, audio.isEnabled, () => false);
  const live = useSyncExternalStore(subscribeSound, audio.isLive, () => false);
  const onShift = phase === 'desk';
  useEffect(() => () => audio.stopLive(), []);
  const O = SITE.onAir;
  const press = () => (live ? audio.stopLive() : void audio.listenLive(loud));
  const note = !onShift ? O.before : !sound ? O.muted : live ? O.live : '';
  return (
    <section className="onair" aria-labelledby="onair-h" data-live={onShift ? 'true' : 'false'}>
      <span className="onair__lamp" aria-hidden="true" />
      <div className="onair__text">
        <h2 id="onair-h" className="onair__label">{onShift ? O.label : O.offLabel}</h2>
        <p className="onair__show"><strong>{O.show}</strong> {O.host}</p>
        <p className="onair__slot">{O.slot}</p>
      </div>
      <div className="onair__action">
        <button type="button" className="pub-btn" disabled={!onShift || !sound} aria-pressed={onShift && sound ? live : undefined} onClick={press}>
          {live ? O.stop : O.listen}
        </button>
        {note && <p className="onair__note" role="status">{note}</p>}
      </div>
    </section>
  );
}

const initials = (n: string) => n.split(/\s+/).map((w) => w.charAt(0)).join('');

export function WeekGrid() {
  const rows = SITE.schedule;
  return (
    <section aria-labelledby="week-h">
      <h2 id="week-h">{SITE.scheduleTitle}</h2>
      <div className="weekgrid__scroll">
        <table className="weekgrid">
          <caption className="sr-only">{SITE.weekGridLabel}</caption>
          <thead>
            <tr>
              <td />
              {SITE.days.map((d) => <th key={d} scope="col">{d}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.time} data-night={r.time === '01:00' ? 'true' : undefined}>
                <th scope="row"><span className="weekgrid__time">{r.time}</span> {r.daypart}</th>
                {SITE.days.map((d, i) => <td key={d}>{i >= 5 && r.weekend ? r.weekend : r.show}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function Presenters() {
  return (
    <section aria-labelledby="pres-h">
      <h2 id="pres-h">{SITE.presentersTitle}</h2>
      <ul className="presenters">
        {SITE.presenters.map((p) => (
          <li key={p.name} className="presenter pub-card">
            {/* An empty frame for the host with no photo. It holds nothing at all. */}
            <span className="presenter__photo" data-empty={p.photo ? undefined : 'true'} role="img" aria-label={SITE.presenterPhotoLabel + p.name}>
              {p.photo ? initials(p.name) : null}
            </span>
            <span className="presenter__name">{p.name}</span>
            <span className="presenter__show">{p.show} <span className="presenter__time">{p.time}</span></span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The studio line number. The last four digits come from the flat on file. */
export function StudioBlock() {
  const setPage = useDesktop((d) => d.setPage);
  const address = PERSONA_FIELDS.find((f) => f.id === 'address')?.value;
  const number = studioLine(address);
  return (
    <section aria-labelledby="studio-h" className="studio">
      <h2 id="studio-h">{SITE.studioTitle}</h2>
      <p>{SITE.studioWriteLead}</p>
      <div className="studio__row">
        <p className="studio__line">
          <span className="studio__label">{SITE.studioLineLabel}</span>
          <span className="studio__number">{number}</span>
        </p>
        <button type="button" className="pub-btn quiet" onClick={() => setPage('send')}>{SITE.studioWriteButton}</button>
      </div>
    </section>
  );
}
