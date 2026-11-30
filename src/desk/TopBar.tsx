import { useGame } from '../state/store';
import { LABELS } from './labels';
import { LISTENER_BASE } from '../data/timings';
import { useNoise } from '../effects/useNoise';
import { Wordmark } from '../ui/Wordmark';
import '../public/public.css';
import { SoundToggle } from '../audio/SoundToggle';
import '../effects/effects.css';

const VU_SEGMENTS = Array.from({ length: 12 }, (_, i) => i);

/** Live listener count (desk R1, game-design v5 'How exposure shows'): a slow drift over the clock,
 *  plus one per exposure. Pure, so it never re-renders faster than the clock minute. */
export const listeners = (clock: number, exposure: number) =>
  LISTENER_BASE + Math.round(9 * Math.sin(Math.floor(clock) / 6)) + exposure;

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
  const count = useGame((g) => (g.act >= 2 ? listeners(g.clock, g.exposure) : null));
  useNoise();
  return (
    <header className="desk-top">
      <Wordmark size="sm" />
      <span className="desk-top__clock mono" data-testid="shift-clock">{time}</span>
      <span className="desk-top__onair" data-lit={onAir ? 'true' : 'false'}>{LABELS.onAir}<span className="sr-only">: {onAir ? LABELS.live : LABELS.off}</span></span>
      <span className="vu" data-testid="vu">
        <span className="vu-label">{LABELS.vu}</span>
        <span className="vu__segs" aria-hidden="true">
          {VU_SEGMENTS.map((i) => (
            <span key={i} className="vu__seg" style={{ '--i': i } as React.CSSProperties} />
          ))}
        </span>
      </span>
      {count !== null && (
        <span className="desk-top__listeners" data-testid="listeners">
          <span className="vu-label">{LABELS.listening}</span>{' '}
          <span className="mono">{count.toLocaleString('en-US')}</span>
        </span>
      )}
      <SoundToggle inline />
      <span className="desk-top__code mono">ND-0{deskCode}</span>
    </header>
  );
}
