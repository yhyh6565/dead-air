import { useState } from 'react';
import { useGame } from '../state/store';
import { audio } from '../audio/engine';
import { SHELL } from '../shell/labels';

export const SOUND_CHOICE_KEY = 'deadair.sound';

/** The judge path (?press=1) goes straight to a ready desk: no sheet. Sound stays one press away in the menu bar. */
const judgePath = () => typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('press') === '1';

const read = (): string | null => {
  try {
    return localStorage.getItem(SOUND_CHOICE_KEY);
  } catch {
    return null;
  }
};

/** A sheet under the menu bar, shown once the first time the desk opens (Act 1). The click is the gesture that lets audio start. */
export function SoundPrompt() {
  const act = useGame((g) => g.act);
  const [asked, setAsked] = useState(() => judgePath() || read() !== null);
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
    <section className="sheet" role="group" aria-label={SHELL.soundPrompt}>
      <p>{SHELL.soundPrompt}</p>
      <div className="sheet__buttons">
        <button type="button" className="sheet__btn" onClick={() => choose(true)}>{SHELL.soundOn}</button>
        <button type="button" className="sheet__btn" onClick={() => choose(false)}>{SHELL.soundQuiet}</button>
      </div>
    </section>
  );
}
