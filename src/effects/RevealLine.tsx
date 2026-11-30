import { useEffect, useRef } from 'react';
import { usePointerVars } from './usePointerVars';
import { useReducedMotion } from './useReducedMotion';
import './effects.css';

export interface RevealLineProps {
  /** Text shown normally. */
  surface: string;
  /** Text shown under the cursor (or fully on keyboard focus). */
  hidden: string;
  /** Called once, the first time the hidden text is shown. */
  onReveal?: () => void;
  id: string;
}

export function RevealLine({ surface, hidden, onReveal, id }: RevealLineProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const revealed = useRef(false);
  const onRevealRef = useRef(onReveal);
  useEffect(() => {
    onRevealRef.current = onReveal;
  });
  const reduced = useReducedMotion();
  usePointerVars(ref);

  const reveal = () => {
    if (revealed.current) return;
    revealed.current = true;
    onRevealRef.current?.();
  };

  return (
    <span
      ref={ref}
      className="reveal-line"
      data-reduced={reduced ? 'true' : undefined}
      data-effect-id={id}
      tabIndex={0}
      onPointerEnter={reveal}
      onFocus={reveal}
    >
      <span className="reveal-line__surface">{surface}</span>
      <span className="reveal-line__hidden">{hidden}</span>
    </span>
  );
}
