import { useGame } from '../state/store';
import { LABELS } from './labels';

const pad = (n: number) => String(n).padStart(2, '0');
/** clock = minutes after 01:00. */
export const formatClock = (clock: number) => {
  const m = 60 + Math.floor(clock);
  return `${pad(Math.floor(m / 60) % 24)}:${pad(m % 60)}`;
};

export function TopBar() {
  const time = useGame((g) => formatClock(g.clock));
  const onAir = useGame((g) => g.act >= 2);
  const deskCode = useGame((g) => g.deskCode);
  return (
    <header className="desk-top">
      <span className="desk-top__clock mono" data-testid="shift-clock">{time}</span>
      <span className="desk-top__onair" data-lit={onAir ? 'true' : 'false'}>{LABELS.onAir}</span>
      <span className="desk-top__vu" role="img" aria-label={LABELS.vu} data-testid="vu">
        <span className="desk-top__vu-fill" />
      </span>
      <span className="desk-top__code mono">ND-0{deskCode}</span>
    </header>
  );
}
