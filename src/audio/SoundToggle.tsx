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

function Speaker({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8v4h3l4 3.5v-11L6 8z" fill="currentColor" />
      {on ? <path d="M13 7.5a3.5 3.5 0 0 1 0 5M15 5a6.5 6.5 0 0 1 0 10" /> : <path d="M13.5 7.5l5 5m0-5l-5 5" />}
    </svg>
  );
}

/** Small fixed button, or (inline) the speaker button in the menu bar. Off by default; the first press creates the AudioContext. */
export function SoundToggle({ engine = audio, inline = false }: { engine?: AudioEngine; inline?: boolean }) {
  const [on, setOn] = useState(engine.isEnabled());
  useEffect(() => engine.onEnabledChange(() => setOn(engine.isEnabled())), [engine]);
  const onDesk = useGame((g) => g.phase === 'desk');
  const label = on ? 'Sound on' : 'Sound off';
  // On the desktop the toggle lives in the menu bar (inline); the corner button is for screens without one.
  if (onDesk && !inline) return null;
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={inline ? label : undefined}
      title={inline ? label : undefined}
      className={inline ? 'menubar__sound' : undefined}
      style={inline ? undefined : style}
      onClick={() => engine.setEnabled(!engine.isEnabled())}
    >
      {inline ? <Speaker on={on} /> : on ? 'Sound: on' : 'Sound: off'}
    </button>
  );
}
