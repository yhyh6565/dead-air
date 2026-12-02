import { Desktop } from '../../src/shell/Desktop';
import { WindowFrame } from '../../src/shell/WindowFrame';
import { WINDOW_IDS } from '../../src/shell/layout';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';

/** The shell with a plain text body in every window, in the fixed DOM order. */
export function Shell() {
  return (
    <Desktop>
      {WINDOW_IDS.map((id) => (
        <WindowFrame key={id} id={id}><button type="button">{`body-${id}`}</button></WindowFrame>
      ))}
    </Desktop>
  );
}

export function reset() {
  useDesktop.getState().resetAll();
  useGame.getState().newShift();
}
