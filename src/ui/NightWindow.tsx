// Payoff illustration: a window at night, a lit lamp, a grey cat sitting in it.
// Inline SVG, tokens only, no image files. Calm line style to match the wordmark.
export function NightWindow({ label, className }: { label: string; className?: string }) {
  return (
    <svg className={`night-window ${className ?? ''}`} viewBox="0 0 120 150" role="img" aria-label={label}>
      <rect x="12" y="10" width="96" height="130" rx="3" fill="var(--color-raised)" stroke="var(--color-border-strong)" strokeWidth="2" />
      <line x1="60" y1="10" x2="60" y2="140" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      <line x1="12" y1="62" x2="108" y2="62" stroke="var(--color-border-strong)" strokeWidth="1.5" />
      {/* lamp: glow, shade, stem, base */}
      <circle cx="84" cy="88" r="22" fill="var(--color-accent-onair)" opacity="0.18" />
      <path d="M76 84 L80 70 H88 L92 84 Z" fill="none" stroke="var(--color-accent-onair)" strokeWidth="2" strokeLinejoin="round" />
      <line x1="84" y1="84" x2="84" y2="118" stroke="var(--color-text-muted)" strokeWidth="2" />
      <line x1="76" y1="118" x2="92" y2="118" stroke="var(--color-text-muted)" strokeWidth="2" strokeLinecap="round" />
      {/* cat: seated silhouette */}
      <path d="M26 118 C24 100 30 90 38 86 L36 74 L42 80 H50 L54 74 L54 86 C60 92 62 106 58 118 Z" fill="var(--color-text-muted)" opacity="0.85" />
      <path d="M58 116 C70 114 68 106 62 108" fill="none" stroke="var(--color-text-muted)" strokeWidth="3" strokeLinecap="round" opacity="0.85" />
      {/* sill */}
      <line x1="6" y1="140" x2="114" y2="140" stroke="var(--color-border-strong)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}
