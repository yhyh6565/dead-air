// The second Browser window of the era-3 scene: the persona's own confirmed details, read only.
import { useGame } from '../state/store';
import { SITE } from '../data/site';
import { PERSONA_FIELDS } from '../data/persona';
import { ADDRESS } from '../public/pages';
import { StaffHeader } from '../public/station';
import '../public/station.css';
import './apps.css';

/** Shown for every field except the start time. The name and the cat are the ones the person confirmed. */
const SHOWN = PERSONA_FIELDS.filter((f) => f.id !== 'start');

export function DetailsPage() {
  const persona = useGame((g) => g.persona);
  const value = (id: string, fallback: string) => (id === 'name' ? persona.name : id === 'cat' ? persona.cat : fallback);
  return (
    <div className="browser">
      <div className="browser__bar">
        <input className="browser__address mono" readOnly aria-label={SITE.addressLabel} value={ADDRESS.hr} />
      </div>
      <div className="browser__view details" data-surface="public" tabIndex={0}>
        <StaffHeader compact />
        <h1 className="details__title">{SITE.hrTitle}</h1>
        <dl className="details__list">
          {SHOWN.map((f) => (
            <div key={f.id} className="details__row">
              <dt>{f.label}</dt>
              <dd>{value(f.id, f.value)}</dd>
            </div>
          ))}
        </dl>
        <p className="details__stamp">{SITE.confirmedStamp}</p>
      </div>
    </div>
  );
}
