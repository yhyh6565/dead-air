import { useState } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/engine';
import { LABELS } from './labels';

export const SOUND_CHOICE_KEY = 'deadair.sound';

const read = (): string | null => {
  try {
    return localStorage.getItem(SOUND_CHOICE_KEY);
  } catch {
    return null;
  }
};

/** Shown once, the first time the desk opens (Act 1). The click is the gesture that lets audio start. */
export function SoundPrompt() {
  const act = useGame((g) => g.act);
  const [asked, setAsked] = useState(() => read() !== null);
  if (asked || act !== 1) return null;
  const choose = (on: boolean) => {
    try {
      localStorage.setItem(SOUND_CHOICE_KEY, on ? 'on' : 'off');
    } catch {
      /* storage blocked: the card simply shows again next visit */
    }
    if (on) audio.setEnabled(true);
    setAsked(true);
  };
  return (
    <section className="sound-prompt" role="group" aria-label={LABELS.soundPrompt}>
      <p>{LABELS.soundPrompt}</p>
      <div className="sound-prompt__buttons">
        <button type="button" className="desk-btn" onClick={() => choose(true)}>{LABELS.soundOn}</button>
        <button type="button" className="desk-btn" onClick={() => choose(false)}>{LABELS.soundQuiet}</button>
      </div>
    </section>
  );
}
