// Stub. Replaced by T12 (Missing, Home, Dead Air).
import { useGame } from '../state/store';

export function EndingScreen() {
  const ending = useGame((g) => g.ending);
  return (
    <main data-surface="public">
      <p>{ending}</p>
    </main>
  );
}
