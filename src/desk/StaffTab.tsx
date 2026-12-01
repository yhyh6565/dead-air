import { useState } from 'react';
import { STAFF } from '../data/staff';
import { COLLEAGUES, COLLEAGUE_STAFF } from '../data/contamination';
import { useGame } from '../state/store';
import { LABELS } from './labels';

export function StaffTab() {
  const deskCode = useGame((g) => g.deskCode);
  const gone = useGame((g) => g.gone);
  const [open, setOpen] = useState<string | null>(null);
  return (
    <>
      <h2 className="desk-h">{LABELS.staff}</h2>
      <table className="desk-staff">
        <thead>
          <tr>
            <th scope="col">{LABELS.code}</th>
            <th scope="col">{LABELS.name}</th>
            <th scope="col">{LABELS.status}</th>
            <th scope="col">{LABELS.lastShift}</th>
          </tr>
        </thead>
        <tbody>
          {[...STAFF.map((s) => ({ ...s, status: s.status as string })), ...COLLEAGUES.filter((c) => gone[c]).map((c) => ({ ...COLLEAGUE_STAFF[c], status: 'Missing' }))].map((s) => {
            const expanded = open === s.code;
            return (
              <tr key={s.code}>
                <td>{s.code}</td>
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
                    <ul className="desk-staff__log">
                      {s.log.map((l, i) => (
                        <li key={i}>
                          <span className="desk-muted">{l.at}</span> {l.text}
                        </li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            );
          })}
          <tr>
            <td>ND-0{deskCode}</td>
            <td />
            <td>{LABELS.onShift}</td>
            <td />
          </tr>
        </tbody>
      </table>
    </>
  );
}
