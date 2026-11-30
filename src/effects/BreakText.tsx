import { useReducedMotion } from './useReducedMotion';

export const BREAK_MAX_LETTERS = 200;

// Fixed pseudo-random offsets per letter index, in -1..1 (no Math.random: stable renders).
const k = (i: number, m: number) => Math.sin(i * m + 1.7);

export interface BreakTextProps {
  text: string;
  /** How many leading characters may break. Default 200. */
  limit?: number;
}

/**
 * Per-letter spans that jitter and blur by --noise, only while html[data-vu=red] (see effects.css).
 * Characters past `limit` stay plain text. Reduced motion: plain text.
 */
export function BreakText({ text, limit = BREAK_MAX_LETTERS }: BreakTextProps) {
  const reduced = useReducedMotion();
  const n = Math.max(0, Math.min(limit, text.length));
  if (reduced || n === 0) return <>{text}</>;
  const head = text.slice(0, n);
  const tail = text.slice(n);
  let i = 0;
  const words = head.split(/(\s+)/).map((w, wi) => {
    if (/^\s+$/.test(w) || w === '') return w;
    return (
      <span className="break-word" key={wi}>
        {[...w].map((ch) => {
          const idx = i++;
          return (
            <span
              className="break-letter"
              key={idx}
              style={{ '--bx': k(idx, 12.9898).toFixed(2), '--by': k(idx, 78.233).toFixed(2), '--bb': Math.abs(k(idx, 37.7)).toFixed(2) } as React.CSSProperties}
            >
              {ch}
            </span>
          );
        })}
      </span>
    );
  });
  return <>{words}{tail}</>;
}
