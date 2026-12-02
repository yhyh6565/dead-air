import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { captureDesk, FLOOD_NODE_CAP } from '../../src/effects/flood';
import { WindowFrame } from '../../src/shell/WindowFrame';
import { BannerHost } from '../../src/shell/BannerHost';
import { useDesktop } from '../../src/state/desktop';
import { useGame } from '../../src/state/store';
import type { WindowId } from '../../src/shell/layout';

const count = (root: Element) => {
  let n = 0;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) n++;
  return n;
};
const rows = (n: number) => Array.from({ length: n }, (_, i) => <li key={i}>row {i}</li>);

function Stage({ per }: { per: number }) {
  const ids: WindowId[] = ['desk', 'chat', 'notes', 'browser'];
  return (
    <div data-desktop>
      <BannerHost />
      {ids.map((id) => <WindowFrame key={id} id={id}><ul>{rows(per)}</ul></WindowFrame>)}
    </div>
  );
}

afterEach(() => { cleanup(); useDesktop.getState().resetAll(); useGame.getState().newShift(); });

describe('flood clone size', () => {
  it('Desk, Chat, Notes and Browser open stay under the cap', () => {
    useGame.getState().signIn();
    (['desk', 'chat', 'notes', 'browser'] as WindowId[]).forEach((id) => useDesktop.getState().openWindow(id));
    render(<Stage per={100} />);
    const clone = captureDesk()!;
    expect(count(clone)).toBeLessThanOrEqual(FLOOD_NODE_CAP);
  });

  it('over the cap, only the three top windows are cloned; banners and inert are left out', () => {
    useGame.getState().signIn();
    (['desk', 'chat', 'notes', 'browser'] as WindowId[]).forEach((id) => useDesktop.getState().openWindow(id));
    useDesktop.getState().pushBanner({ app: 'Chat', text: 'a banner', target: 'chat' });
    render(<Stage per={1000} />);
    const clone = captureDesk()!;
    expect(clone.querySelectorAll('[data-window]').length).toBe(3);
    expect(clone.querySelector('[data-window="desk"]')).toBeNull(); // the lowest in z
    expect(clone.querySelector('[data-banner-layer]')).toBeNull();
    expect(clone.querySelector('[inert]')).toBeNull();
  });
});
