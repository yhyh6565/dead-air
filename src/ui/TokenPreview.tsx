import { useEffect, useRef, useState } from 'react';

const SURFACES = ['public', 'desk'] as const;
const COLORS = [
  'bg', 'surface', 'raised', 'border', 'text', 'text-muted',
  'accent-onair', 'accent-focus', 'danger-subtle', 'ok-subtle',
] as const;
const SIZES = [1, 2, 3, 4, 5, 6] as const;
const SPACES = [1, 2, 3, 4, 5, 6, 7, 8] as const;

function lum(hex: string): number {
  const v = hex.replace('#', '');
  const ch = (i: number) => {
    const c = parseInt(v.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * ch(0) + 0.7152 * ch(2) + 0.0722 * ch(4);
}

function ratio(a: string, b: string): number {
  const x = lum(a);
  const y = lum(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

type Resolved = Record<string, string>;

function Panel({ surface }: { surface: (typeof SURFACES)[number] }) {
  const ref = useRef<HTMLElement>(null);
  const [c, setC] = useState<Resolved>({});

  useEffect(() => {
    if (!ref.current) return;
    const cs = getComputedStyle(ref.current);
    const next: Resolved = {};
    for (const n of [...COLORS, 'on-accent']) next[n] = cs.getPropertyValue(`--color-${n}`).trim();
    setC(next);
  }, []);

  const against = (name: string, bg: string) =>
    c[name] && c[bg] ? ratio(c[name], c[bg]).toFixed(2) : '';

  return (
    <section
      ref={ref}
      data-surface={surface}
      style={{ background: 'var(--color-bg)', color: 'var(--color-text)', padding: 'var(--space-5)', flex: '1 1 0', minWidth: 0 }}
    >
      <h2 style={{ fontSize: 'var(--font-size-4)', marginBottom: 'var(--space-4)' }}>{surface}</h2>

      <h3 style={{ fontSize: 'var(--font-size-2)', marginBottom: 'var(--space-2)' }}>Colour</h3>
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 'var(--space-2)' }}>
        {COLORS.map((n) => (
          <li key={n} style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', fontSize: 'var(--font-size-2)' }}>
            <span style={{ width: 40, height: 24, background: `var(--color-${n})`, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-2)' }} />
            <span style={{ width: 120 }}>{n}</span>
            <code style={{ color: 'var(--color-text-muted)' }}>{c[n]}</code>
          </li>
        ))}
      </ul>
      <p className="mono" style={{ fontSize: 'var(--font-size-1)', color: 'var(--color-text-muted)', margin: 'var(--space-3) 0 var(--space-5)', lineHeight: 1.7 }}>
        text on bg {against('text', 'bg')} · text on surface {against('text', 'surface')} · text on raised {against('text', 'raised')}<br />
        muted on bg {against('text-muted', 'bg')} · muted on surface {against('text-muted', 'surface')} · muted on raised {against('text-muted', 'raised')}<br />
        on-air pill {against('on-accent', 'accent-onair')} · focus on bg {against('accent-focus', 'bg')} · on-air on bg {against('accent-onair', 'bg')}<br />
        text on danger {against('text', 'danger-subtle')} · text on ok {against('text', 'ok-subtle')}
      </p>

      <h3 style={{ fontSize: 'var(--font-size-2)', marginBottom: 'var(--space-2)' }}>Type</h3>
      {SIZES.map((n) => (
        <div key={n} style={{ fontSize: `var(--font-size-${n})`, lineHeight: 'var(--line-height-tight)', marginBottom: 'var(--space-1)' }}>
          {n} Thanks for your letter.
        </div>
      ))}
      <div className="mono" style={{ fontSize: 'var(--font-size-2)', color: 'var(--color-text-muted)', margin: 'var(--space-2) 0 var(--space-5)' }}>
        <time>02:47:13</time> ND-07 · mono
      </div>

      <h3 style={{ fontSize: 'var(--font-size-2)', marginBottom: 'var(--space-2)' }}>Spacing</h3>
      <div style={{ display: 'grid', gap: 'var(--space-1)', marginBottom: 'var(--space-5)' }}>
        {SPACES.map((n) => (
          <div key={n} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', fontSize: 'var(--font-size-1)' }}>
            <span style={{ width: 52 }} className="mono">space-{n}</span>
            <span style={{ height: 8, width: `var(--space-${n})`, background: 'var(--color-accent-focus)', borderRadius: 'var(--radius-1)' }} />
          </div>
        ))}
      </div>

      <h3 style={{ fontSize: 'var(--font-size-2)', marginBottom: 'var(--space-2)' }}>Components</h3>
      <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
        <button
          type="button"
          style={{ padding: 'var(--space-2) var(--space-4)', background: 'var(--color-raised)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-2)', boxShadow: 'var(--shadow-1)' }}
        >
          Approve
        </button>
        <input
          aria-label="Preferred name"
          defaultValue="Jamie"
          style={{ padding: 'var(--space-2) var(--space-3)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-2)' }}
        />
        <span
          style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-1) var(--space-3)', background: 'var(--color-accent-onair)', color: 'var(--color-on-accent)', borderRadius: 'var(--radius-pill)', fontSize: 'var(--font-size-1)', fontWeight: 600, letterSpacing: '0.08em' }}
        >
          <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'currentColor' }} />
          ON AIR
        </span>
      </div>

      <div
        style={{ display: 'grid', gridTemplateColumns: 'auto 1fr auto', gap: 'var(--space-3)', alignItems: 'baseline', padding: 'var(--space-3) var(--space-4)', background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-3)', boxShadow: 'var(--shadow-2)' }}
      >
        <time className="mono" style={{ fontSize: 'var(--font-size-1)', color: 'var(--color-text-muted)' }}>01:12</time>
        <span>
          <strong style={{ fontWeight: 600 }}>Northside</strong>
          <span style={{ color: 'var(--color-text-muted)' }}> Hello to whoever is up at the station…</span>
        </span>
        <span style={{ fontSize: 'var(--font-size-1)', padding: '0 var(--space-2)', background: 'var(--color-ok-subtle)', borderRadius: 'var(--radius-1)' }}>new</span>
      </div>
    </section>
  );
}

export function TokenPreview() {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      {SURFACES.map((s) => <Panel key={s} surface={s} />)}
    </div>
  );
}
