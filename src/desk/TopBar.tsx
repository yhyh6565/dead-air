import { useGame } from '../state/store';
import { LABELS } from './labels';
import { useNoise } from '../effects/useNoise';
import '../effects/effects.css';

const VU_SEGMENTS = Array.from({ length: 12 }, (_, i) => i);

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
  useNoise();
  return (
    <header className="desk-top">
      <span className="desk-top__clock mono" data-testid="shift-clock">{time}</span>
      <span className="desk-top__onair" data-lit={onAir ? 'true' : 'false'}>{LABELS.onAir}</span>
      <span className="vu" data-testid="vu">
        <span className="vu-label">{LABELS.vu}</span>
        <span className="vu__segs" aria-hidden="true">
          {VU_SEGMENTS.map((i) => (
            <span key={i} className="vu__seg" style={{ '--i': i } as React.CSSProperties} />
          ))}
        </span>
      </span>
      <span className="desk-top__code mono">ND-0{deskCode}</span>
    </header>
  );
}
