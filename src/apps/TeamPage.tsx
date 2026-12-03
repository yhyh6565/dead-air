// The Team page of the staff portal: the roster (ND-01 to ND-06 Missing, colleagues once deactivated, this desk).
// `ending`: the Missing ending. This desk's row turns from On shift to Missing.
import { useState } from 'react';
import { STAFF } from '../data/staff';
import { COLLEAGUES, COLLEAGUE_STAFF } from '../data/contamination';
import { SITE } from '../data/site';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { LABELS } from '../desk/labels';
import { ENDINGS } from '../data/endings';
import { Shell } from '../public/pages';
import { Roster } from './Roster';
import '../endings/endings.css';

export function TeamPage({ ending = false, children }: { ending?: boolean; children?: React.ReactNode }) {
  const deskCode = useGame((g) => g.deskCode);
  const gone = useGame((g) => g.gone);
  const persona = useGame((g) => g.persona);
  const phase = useGame((g) => g.phase);
  const setPage = useDesktop((d) => d.setPage);
  const [open, setOpen] = useState<string | null>(null);
  const rows = [
    ...STAFF.map((s) => ({ ...s, status: s.status as string })),
    ...COLLEAGUES.filter((c) => gone[c]).map((c) => ({ ...COLLEAGUE_STAFF[c], status: 'Missing' })),
  ];
  const initial = (persona.name || '').trim().charAt(0);
  const status = ENDINGS.missing.staffStatus;
  const during = phase === 'desk';
  return (
    <Shell staff menu={during} head={<header className="pub-head"><h1>{SITE.teamTitle}</h1></header>}>
      {!ending && <Roster />}
      <table className="pub-staff">
        <thead>
          <tr>
            <th scope="col">{LABELS.code}</th>
            <th scope="col">{LABELS.name}</th>
            <th scope="col">{LABELS.status}</th>
            <th scope="col">{LABELS.lastShift}</th>
          </tr>
        </thead>
        <tbody>
          {/* This desk. On the Missing ending it sits at the top, so the change is seen at once. */}
          {ending && (
            <tr className="pub-staff__you">
              <th scope="row">ND-0{deskCode}</th>
              <td>{ending && initial ? `${initial}.` : ''}</td>
              <td>
                {ending ? (
                  <span className="end-staff__flip-new">{status}</span>
                ) : (
                  LABELS.onShift
                )}
              </td>
              <td />
            </tr>
          )}
          {rows.map((s) => {
            const expanded = open === s.code;
            return (
              <tr key={s.code}>
                <th scope="row">{s.code}</th>
                <td>{s.name}</td>
                <td>{s.status}</td>
                <td>
                  <button
                    type="button"
                    className="desk-btn"
                    aria-expanded={expanded}
                    aria-label={`${expanded ? LABELS.hideLog : LABELS.showLog} ${s.code}`}
                    onClick={() => setOpen(expanded ? null : s.code)}
                  >
                    {expanded ? LABELS.hideLog : LABELS.showLog}
                  </button>
                  {expanded && (
                    <ul className="pub-staff__log">
                      {s.log.map((l, i) => (
                        <li key={i}><span className="desk-muted">{l.at}</span> {l.text}</li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            );
          })}
          {!ending && (
            <tr>
              <th scope="row">ND-0{deskCode}</th>
              <td>{ending && initial ? `${initial}.` : ''}</td>
              <td>
                {ending ? (
                  <span className="end-staff__flip-new">{status}</span>
                ) : (
                  LABELS.onShift
                )}
              </td>
              <td />
            </tr>
          )}
        </tbody>
      </table>
      {ending && <Roster />}
      {!ending && !during && <button type="button" className="pub-link" onClick={() => setPage('hr')}>{SITE.teamBack}</button>}
      {children}
    </Shell>
  );
}
