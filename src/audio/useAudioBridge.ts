import { useEffect } from 'react';
import { useGame } from '../state/store';
import { NOT_REAL } from '../data/lookup';
import { FINAL_LETTER } from '../data/letters';
import { fill } from '../data/fill';
import { audio, type AudioEngine, type AudioMode } from './engine';

const LAST_LINE = FINAL_LETTER.lines[FINAL_LETTER.lines.length - 1]!;

/** Bed mode for the current screen. Bed only on air (Acts 2-3); near silence in Act 4; silent elsewhere. */
export function modeFor(g: { phase: string; act: number; ending: string | null }): AudioMode {
  if (g.phase === 'ending') return g.ending === 'deadair' ? 'deadair' : 'ending';
  if (g.phase !== 'desk') return 'off';
  return g.act === 2 || g.act === 3 ? 'bed' : g.act === 4 ? 'quiet' : 'off';
}

/** Mount once. Watches the store and drives the engine. Renders nothing, holds no React state. */
export function useAudioBridge(engine: AudioEngine = audio): void {
  useEffect(() => {
    let prev = useGame.getState();
    let spoken = false;

    const sync = () => {
      const g = useGame.getState();
      engine.setMode(modeFor(g));

      if (g.phase !== 'ending') {
        const before = new Set(prev.aired);
        for (const id of g.aired) if (!before.has(id)) {
          const wrong = NOT_REAL.has(id);
          engine.chime(wrong);
          if (wrong) engine.sting('wrong');
        }
      }
      if (g.log.deadAirCount > prev.log.deadAirCount) {
        engine.sting('deadair');
        engine.deadAirCut();
      }
      if (g.phase === 'desk' && g.act === 4 && !(prev.phase === 'desk' && prev.act === 4)) engine.sting('letter4b');

      // Act 4: read the last line of the 4B letter once per visit, only if sound is on.
      const inAct4 = g.phase === 'desk' && g.act === 4;
      if (!inAct4) {
        if (spoken) engine.cancelSpeech();
        spoken = false;
      } else if (!spoken && engine.isEnabled()) {
        spoken = engine.speak(fill(LAST_LINE.text, g.persona));
      }
      prev = g;
    };

    sync();
    const onLoud = () => engine.sting('loud');
    const onEcho = () => engine.echo();
    window.addEventListener('deadair:loud', onLoud);
    window.addEventListener('deadair:echo', onEcho);
    const unsub = useGame.subscribe(sync);
    const unsubSound = engine.onEnabledChange(sync);
    return () => {
      unsub();
      window.removeEventListener('deadair:loud', onLoud);
      window.removeEventListener('deadair:echo', onEcho);
      unsubSound();
    };
  }, [engine]);
}
