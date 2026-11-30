// Stub. Replaced by T08 (Desk layout, TopBar, Inbox, LetterView, Slot).
import { useGame } from '../state/store';

export function Desk() {
  const act = useGame((g) => g.act);
  return (
    <main data-surface="desk">
      <p>Desk, act {act}</p>
    </main>
  );
}
