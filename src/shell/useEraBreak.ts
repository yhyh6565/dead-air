import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { eraFor, ERA_GLITCH_MS } from '../state/era';
import { ERA_CUT_MS } from '../data/timings';
import { useReducedMotion } from '../effects/useReducedMotion';

/**
 * Set for the length of the fall between two eras, never under reduced motion.
 * 'true' is the 650 ms red-band break (1998 and 1986); 'cut' is the 1974 fall, a hard cut to black for 400 ms.
 */
export function useEraBreak(): 'true' | 'cut' | undefined {
  const era = useGame((g) => eraFor(g.exposure));
  const reduced = useReducedMotion();
  const prev = useRef(era);
  const [glitch, setGlitch] = useState<'true' | 'cut' | undefined>(undefined);
  useEffect(() => {
    const fell = era > prev.current;
    prev.current = era;
    if (!fell || reduced) return;
    setGlitch(era === 3 ? 'cut' : 'true');
    const id = window.setTimeout(() => setGlitch(undefined), era === 3 ? ERA_CUT_MS : ERA_GLITCH_MS);
    return () => window.clearTimeout(id);
  }, [era, reduced]);
  return glitch;
}
