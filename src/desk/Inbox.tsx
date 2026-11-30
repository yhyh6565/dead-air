import { useGame } from '../state/store';
import { letterById } from '../data/letters';
import { fill } from '../data/fill';
import { LABELS } from './labels';

export function Inbox() {
  const inbox = useGame((g) => g.inbox);
  const selected = useGame((g) => g.selected);
  const act = useGame((g) => g.act);
  const persona = useGame((g) => g.persona);
  const select = useGame((g) => g.select);
  const onAir = act === 2 || act === 3;
  return (
    <nav className="desk-inbox" aria-label={LABELS.inbox}>
      <h2 className="desk-h">{LABELS.inbox}</h2>
      <ul>
        {inbox.map((id, i) => {
          const l = letterById(id);
          if (!l) return null;
          return (
            <li key={id}>
              <button
                type="button"
                className="desk-row"
                data-selected={selected === id ? 'true' : undefined}
                data-top={onAir && i === 0 ? 'true' : undefined}
                aria-current={selected === id ? 'true' : undefined}
                onClick={() => select(id)}
              >
                <span className="mono desk-row__time">{l.sentAt}</span>
                <span className="desk-row__sender">{fill(l.sender, persona)}</span>
                <span className="desk-row__line">{fill(l.lines[0]?.text ?? '', persona)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
