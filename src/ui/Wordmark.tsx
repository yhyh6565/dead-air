// Station wordmark for the public surface. Inline SVG, no image files, no web fonts.
// The mark is a broadcast dot with three rings; the outer ring has a small gap on the right.
import { SITE } from '../data/site';

export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return (
    <span className={`wordmark wordmark--${size}`}>
      <svg className="wordmark__mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
        <circle cx="16" cy="16" r="3" fill="currentColor" />
        <circle cx="16" cy="16" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="16" cy="16" r="12" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.7" />
        <path d="M16 1.5 A14.5 14.5 0 1 0 29.6 11" fill="none" stroke="currentColor" strokeWidth="1.6" opacity="0.4" />
      </svg>
      <span className="wordmark__text">{SITE.station}</span>
    </span>
  );
}
