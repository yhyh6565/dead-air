import { useEffect, useRef, type ReactNode } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { startTicker } from '../state/ticker';
import { eraFor } from '../state/era';
import { useNoise } from '../effects/useNoise';
import { SoundPrompt } from '../desk/SoundPrompt';
import { MenuBar } from './MenuBar';
import { Wallpaper } from './Wallpaper';
import { WindowLayer, focusFrame } from './WindowLayer';
import { Dock } from './Dock';
import { BannerHost } from './BannerHost';
import { useEraBreak } from './useEraBreak';
import { useTabWatch } from './useTabWatch';
import { ENDING_SILENCE_MS, SHELL } from './labels';
import './era.css';
import './shell.css';
import './motion.css';

/** Windows that open on their own as the story moves: Mail at the start, Browser for the portal and after the silence. */
function useOpenForPhase() {
  const phase = useGame((g) => g.phase);
  const none = useDesktop((d) => d.open.length === 0);
  useEffect(() => {
    if (phase === 'public' && none) useDesktop.getState().openWindow('mail');
  }, [phase, none]);
  useEffect(() => {
    if (phase === 'hr' || phase === 'signin') useDesktop.getState().openWindow('browser');
    if (phase !== 'ending') return;
    const id = window.setTimeout(() => useDesktop.getState().openWindow('browser'), ENDING_SILENCE_MS);
    return () => window.clearTimeout(id);
  }, [phase]);
}

/** Scene B: when the second Browser opens by itself it takes focus once, unless the person is typing somewhere. */
function useSceneBFocus() {
  const there = useDesktop((d) => d.open.includes('browser2'));
  useEffect(() => {
    if (!there) return;
    const a = document.activeElement;
    if (a && a.matches('input, textarea, select, [contenteditable="true"]')) return;
    // The era-3 open is delayed: try now and again once it has settled.
    const grab = () => document.querySelector<HTMLElement>('[data-window="browser2"]')?.focus();
    grab();
    const id = window.setTimeout(grab, 320);
    return () => window.clearTimeout(id);
  }, [there]);
}

/** On entering the desk the Desk window takes keyboard focus once, if nothing else has it. Later focus is never taken. */
function useFocusDeskOnce() {
  const onDesk = useGame((g) => g.phase === 'desk');
  const there = useDesktop((d) => d.open.includes('desk'));
  const done = useRef(false);
  useEffect(() => {
    if (!onDesk) { done.current = false; return; }
    if (!there || done.current) return;
    done.current = true;
    const a = document.activeElement;
    if (!a || a === document.body) document.querySelector<HTMLElement>('[data-window="desk"]')?.focus();
  }, [onDesk, there]);
}

/** The root: era tokens, the one clock loop, the mic, and the fixed layers. Windows come in as children. */
export function Desktop({ children }: { children?: ReactNode }) {
  const era = useGame((g) => eraFor(g.exposure));
  const onDesk = useGame((g) => g.phase === 'desk');
  const glitch = useEraBreak();
  useEffect(() => startTicker(), []);
  useNoise();
  useTabWatch();
  useOpenForPhase();
  useSceneBFocus();
  useFocusDeskOnce();

  const skip = (e: React.MouseEvent) => {
    e.preventDefault();
    const { open, z } = useDesktop.getState();
    const target = open.includes('desk') ? 'desk' : z.at(-1);
    if (target) focusFrame(target);
  };

  return (
    <div className="desktop" data-desktop data-era={era} data-glitch={glitch}>
      <a className="skip-link" href="#window-layer" onClick={skip}>{onDesk ? SHELL.skipDesk : SHELL.skipWindows}</a>
      {/* Era 3 crushes some labels into coarse pixels (era.css). */}
      <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: 'absolute' }}>
        <filter id="era-crush" x="0" y="0">
          <feFlood x="1" y="1" width="1" height="1" />
          <feComposite width="3" height="3" />
          <feTile result="grid" />
          <feComposite in="SourceGraphic" in2="grid" operator="in" />
          <feMorphology operator="dilate" radius="1" />
        </filter>
      </svg>
      <MenuBar />
      <Wallpaper />
      <Dock />
      <WindowLayer>{children}</WindowLayer>
      <BannerHost />
      <SoundPrompt />
    </div>
  );
}
