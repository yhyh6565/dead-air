import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { eraFor, ERA_GLITCH_MS } from '../state/era';
import { useReducedMotion } from '../effects/useReducedMotion';

/** True for ERA_GLITCH_MS after the era falls. Never under reduced motion. */
export function useEraBreak(): boolean {
  const era = useGame((g) => eraFor(g.exposure));
  const reduced = useReducedMotion();
  const prev = useRef(era);
  const [glitch, setGlitch] = useState(false);
  useEffect(() => {
    const fell = era > prev.current;
    prev.current = era;
    if (!fell || reduced) return;
    setGlitch(true);
    const id = window.setTimeout(() => setGlitch(false), ERA_GLITCH_MS);
    return () => window.clearTimeout(id);
  }, [era, reduced]);
  return glitch;
}
