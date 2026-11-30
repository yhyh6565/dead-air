import { useEffect, useState } from 'react';
import { audio, type AudioEngine } from './engine';

const style: React.CSSProperties = {
  position: 'fixed',
  right: 'var(--space-3)',
  bottom: 'var(--space-3)',
  zIndex: 'var(--z-overlay)' as unknown as number,
  padding: 'var(--space-1) var(--space-3)',
  fontFamily: 'var(--font-ui)',
  fontSize: 'var(--font-size-1)',
  color: 'var(--color-text)',
  background: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-pill)',
  cursor: 'pointer',
};

/** Small fixed button on every screen. Off by default; the first press creates the AudioContext. */
export function SoundToggle({ engine = audio }: { engine?: AudioEngine }) {
  const [on, setOn] = useState(engine.isEnabled());
  useEffect(() => engine.onEnabledChange(() => setOn(engine.isEnabled())), [engine]);
  return (
    <button type="button" aria-pressed={on} style={style} onClick={() => engine.setEnabled(!engine.isEnabled())}>
      {on ? 'Sound: on' : 'Sound: off'}
    </button>
  );
}
