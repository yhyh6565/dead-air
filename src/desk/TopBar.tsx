import { useGame } from '../state/store';
import { LABELS } from './labels';
import { formatClock, listeners } from '../state/format';
import { useNoise } from '../effects/useNoise';
import { Wordmark } from '../ui/Wordmark';
import '../public/public.css';
import { SoundToggle } from '../audio/SoundToggle';
import '../effects/effects.css';

const VU_SEGMENTS = Array.from({ length: 12 }, (_, i) => i);

export { formatClock, listeners };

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
