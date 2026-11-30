import { useEffect, useState } from 'react';
import { useGame } from '../state/store';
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

const inlineStyle: React.CSSProperties = { ...style, position: 'static', zIndex: 'auto' as unknown as number };

/** Small fixed button on every screen. Off by default; the first press creates the AudioContext. */
export function SoundToggle({ engine = audio, inline = false }: { engine?: AudioEngine; inline?: boolean }) {
  const [on, setOn] = useState(engine.isEnabled());
  useEffect(() => engine.onEnabledChange(() => setOn(engine.isEnabled())), [engine]);
  const onDesk = useGame((g) => g.phase === 'desk');
  // On the desk the toggle lives in the top bar (inline); elsewhere it stays in the corner.
  if (onDesk && !inline) return null;
  return (
    <button type="button" aria-pressed={on} style={inline ? inlineStyle : style} onClick={() => engine.setEnabled(!engine.isEnabled())}>
      {on ? 'Sound: on' : 'Sound: off'}
    </button>
  );
}
