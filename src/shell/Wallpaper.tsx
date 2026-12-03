import { useEffect, useMemo, type ReactNode } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { DARK_4B_MS } from '../data/timings';
import { eraFor, type Era } from '../state/era';
import { buildScene, CLOSE, H, W, type Kind, type Scene } from './wallpaperScene';
import './wallpaper.css';

/**
 * The wallpaper: one static night scene, restyled per era. One SVG, computed once per era from a fixed seed.
 * Only the tower light and a few stars animate (opacity, see wallpaper.css); reduced motion turns both off.
 * 2026 smooth gradients; 1998 few colours and Bayer dither; 1986 amber outlines; 1974 red, torn, 4B up close.
 */
const KIND: Record<Era, Kind> = { 0: 'smooth', 1: 'snap', 2: 'rough', 3: 'smooth' };

interface Pal {
  sky: [number, string][]; far: string; blocks: string[]; win: string; lit: string; hill: string; ridge: string;
  line: string; star: string; light: string; mist: string;
}
const PAL: Record<0 | 1 | 3, Pal> = {
  0: {
    sky: [[0, '#030815'], [0.3, '#06122b'], [0.55, '#0a2340'], [0.78, '#0f3d52'], [1, '#1a5d63']],
    far: '#050c13', blocks: ['#070f19', '#09131e', '#0b1823', '#0e1d29'], win: '#0d1a27', lit: '#ffc25a',
    hill: '#04090d', ridge: '#02050a', line: '#05090f', star: '#cfe0ff', light: '#ff3b2e', mist: '#6fa6ad',
  },
  1: {
    sky: [[0, '#040a1c'], [0, '#071730'], [0, '#0a2644'], [0, '#0e3650'], [0, '#13475a'], [0, '#1b5963']],
    far: '#060c12', blocks: ['#0a1018', '#0c1520', '#0e1a28', '#112030'], win: '#1a2636', lit: '#ffd23c',
    hill: '#06100e', ridge: '#030806', line: '#04070c', star: '#9fb8d8', light: '#ff2a2a', mist: '#2b6f73',
  },
  3: {
    sky: [[0, '#080000'], [0.4, '#150201'], [0.75, '#2a0605'], [1, '#3a0a07']],
    far: '#0a0000', blocks: ['#0c0101', '#100202', '#140303', '#180404'], win: '#1c0404', lit: '#ff8a5a',
    hill: '#080000', ridge: '#040000', line: '#4a1210', star: '#ff9a8a', light: '#ff5a44', mist: '#b0463a',
  },
};
const AMBER = '#ffb43a';
const BG2 = '#0d0700';
const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
/** One 4x4 Bayer tile (cells of 4 units): the cells below the threshold are on. */
const bayer = (n: number) => BAYER.flatMap((row, r) => row.map((v, c) => (v < n ? `M${c * 4} ${r * 4}h4v4h-4z` : ''))).join('');
const SKY_Y = 830;
const TEARS: [number, number, number][] = [[0, 150, 0], [150, 300, -12], [300, 395, 9], [395, 545, 0], [545, 700, -8], [700, H, 14]];

const Light = ({ s, c, era }: { s: Scene; c: string; era: Era }) => (
  <g className="wp-light" data-wp="light">
    {era === 2 ? <circle cx={s.tower.x} cy={s.tower.lightY} r={4} fill="none" stroke={AMBER} strokeWidth={1.6} />
      : era === 1 ? <rect x={s.tower.x - 4} y={s.tower.lightY - 4} width={8} height={8} fill={c} />
      : <>
        <circle cx={s.tower.x} cy={s.tower.lightY} r={18} fill="url(#wp-redglow)" />
        <circle cx={s.tower.x} cy={s.tower.lightY} r={3.2} fill={c} />
      </>}
  </g>
);

/** The lit window of 4B. In 1974 it holds a cat and a person; the group is enlarged by the parent. */
function Lit4B({ s, era, p }: { s: Scene; era: Era; p: Pal }) {
  const { x, y, w, h } = s.lit;
  // The unlit window under the lit one. wallpaper.css shows it, and hides the rest, while the Address row's light-off runs.
  const unlit = <rect data-wp="4b-dark" x={x} y={y} width={w} height={h} fill={era === 2 ? BG2 : p.win} />;
  if (era === 3) {
    const o = (dx: number, dy: number) => `${r(x + dx)} ${r(y + dy)}`;
    return (
      <g data-wp="4b" data-lit="true">
        {unlit}
        <circle cx={x + w / 2} cy={y + h / 2} r={22} fill="url(#wp-glow)" />
        <rect x={x} y={y} width={w} height={h} fill="url(#wp-warm)" />
        <g fill="#120000">
          <circle cx={x + 8.8} cy={y + 5.4} r={1.7} />
          <path d={`M${o(5.9, h)}L${o(6, 10.3)}Q${o(6.1, 8.1)} ${o(8.8, 7.9)}Q${o(11.5, 8.1)} ${o(11.6, 10.3)}L${o(11.7, h)}z`} />
          <ellipse cx={x + 3.1} cy={y + 14.2} rx={1.9} ry={2.5} />
          <circle cx={x + 3.1} cy={y + 11.4} r={1.35} />
          <path d={`M${o(1.8, 10.9)}L${o(2, 9.2)}L${o(3, 10.2)}zM${o(4.4, 10.9)}L${o(4.2, 9.2)}L${o(3.2, 10.2)}z`} />
          <rect x={x} y={y + h - 0.9} width={w} height={0.9} />
        </g>
        <path d={`M${o(4.8, 15.8)}Q${o(6.2, 15.6)} ${o(5.4, 13)}`} fill="none" stroke="#120000" strokeWidth={0.6} strokeLinecap="round" />
        <rect x={x} y={y} width={w} height={h} fill="none" stroke="#120000" strokeWidth={0.7} />
      </g>
    );
  }
  if (era === 2) {
    return (
      <g data-wp="4b" data-lit="true" fill="none" stroke={AMBER} strokeWidth={1.5}>
        {unlit}
        <rect x={x} y={y} width={w} height={h} fill={BG2} />
        <path d={`M${x + 1} ${y + 4}h${w - 2}M${x + 1} ${y + 8}h${w - 2}M${x + 1} ${y + 12}h${w - 2}M${x + w / 2} ${y}v${h}`} strokeWidth={1} />
      </g>
    );
  }
  return (
    <g data-wp="4b" data-lit="true">
      {unlit}
      {era === 0 ? <circle cx={x + w / 2} cy={y + h / 2} r={34} fill="url(#wp-glow)" /> 
        : null}
      <rect x={x} y={y} width={w} height={h} fill={p.lit} />
      <path d={`M${x + w / 2} ${y}v${h}`} stroke="#6a3a10" strokeWidth={era === 1 ? 2 : 0.8} opacity={era === 1 ? 1 : 0.55} />
    </g>
  );
}
const r = (n: number) => Math.round(n * 10) / 10;

function Stars({ s, era, p }: { s: Scene; era: Era; p: Pal }) {
  const fill = era === 2 ? AMBER : p.star;
  return (
    <g fill={fill}>
      {s.stars.map((d, i) => <path key={i} d={d} opacity={[0.35, 0.6, 0.9][i]} />)}
      {era !== 1 && s.twinkle.map((t, i) => (
        <circle key={i} className="wp-tw" cx={t.x} cy={t.y} r={t.r} opacity={0.7}
          style={{ ['--d' as string]: `${t.dur}s`, ['--dl' as string]: `-${t.delay}s` }} />
      ))}
    </g>
  );
}

function Sky({ era }: { era: Era }) {
  if (era === 2) return <rect width={W} height={H} fill={BG2} />;
  if (era === 1) {
    const c = PAL[1].sky.map(([, col]) => col);
    const t = [150, 300, 450, 590, 720];
    return (
      <>
        <rect width={W} height={H} fill={c[0]} />
        {t.map((y, i) => <rect key={`f${i}`} y={y + 24} width={W} height={SKY_Y - y - 24 + 90} fill={c[i + 1]} />)}
        {t.flatMap((y, i) => [0, 1, 2].map((k) => <rect key={`d${i}${k}`} y={y - 24 + k * 16} width={W} height={16} fill={`url(#wp-d${i}${k})`} />))}
      </>
    );
  }
  return <rect width={W} height={H} fill="url(#wp-sky)" />;
}

function Defs({ era, s }: { era: Era; s: Scene }) {
  const p = era === 2 ? PAL[0] : PAL[era];
  return (
    <defs>
      {(era === 0 || era === 3) && (
        <linearGradient id="wp-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={SKY_Y}>
          {p.sky.map(([o, c]) => <stop key={o} offset={o} stopColor={c} />)}
        </linearGradient>
      )}
      {era !== 2 && (
        <radialGradient id="wp-glow"><stop offset="0" stopColor={p.lit} stopOpacity={era === 3 ? 0.5 : 0.4} /><stop offset="1" stopColor={p.lit} stopOpacity="0" /></radialGradient>
      )}
      {era !== 2 && era !== 1 && (
        <radialGradient id="wp-redglow"><stop offset="0" stopColor={p.light} stopOpacity="0.85" /><stop offset="1" stopColor={p.light} stopOpacity="0" /></radialGradient>
      )}
      {era === 3 && (
        <linearGradient id="wp-warm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffb07a" /><stop offset="1" stopColor="#e2552f" /></linearGradient>
      )}
      {era === 1 && [0, 1, 2, 3, 4].flatMap((i) => [0, 1, 2].map((k) => (
        <pattern key={`${i}${k}`} id={`wp-d${i}${k}`} width="16" height="16" patternUnits="userSpaceOnUse">
          <path d={bayer(4 * (k + 1))} fill={PAL[1].sky[i + 1]?.[1]} />
        </pattern>
      )))}
      {era === 1 && [0, 1].map((k) => (
        <pattern key={`m${k}`} id={`wp-m${k}`} width="16" height="16" patternUnits="userSpaceOnUse"><path d={bayer(4 + 4 * k)} fill={PAL[1].mist} /></pattern>
      ))}
      {(era === 0 || era === 3) && (
        <>
          <linearGradient id="wp-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.55" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="wp-mistmask"><rect x="0" y="620" width={W} height="210" fill="url(#wp-fade)" /></mask>
          <filter id="wp-mist" x="0" y="620" width={W} height="210" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.0032 0.017" numOctaves="3" seed="7" />
            <feColorMatrix type="matrix" values={`0 0 0 0 ${hex(p.mist, 0)} 0 0 0 0 ${hex(p.mist, 1)} 0 0 0 0 ${hex(p.mist, 2)} 2.1 0 0 0 -0.75`} />
            <feGaussianBlur stdDeviation="5" />
          </filter>
        </>
      )}
      {era === 3 && TEARS.map(([a, b], i) => <clipPath key={i} id={`wp-t${i}`}><rect x="-80" y={a} width={W + 160} height={b - a} /></clipPath>)}
      {era === 3 && <g id="wp-scene"><Layers era={3} s={s} p={PAL[3]} /></g>}
    </defs>
  );
}
const hex = (c: string, i: number) => r(parseInt(c.slice(1 + i * 2, 3 + i * 2), 16) / 255);

/** All the layers, back to front. In 1986 shapes are outlines over a near-black fill that only hides what is behind. */
function Layers({ era, s, p }: { era: Era; s: Scene; p: Pal }) {
  const line = era === 2;
  const stroke = (op: number, w: number) => ({ fill: 'none', stroke: AMBER, strokeWidth: w, opacity: op, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const });
  const dark = { fill: 'none', stroke: p.line, strokeLinecap: 'round' as const };
  const close = era === 3 ? { transform: `translate(${r(CLOSE.tx - CLOSE.scale * s.lit.cx)} ${r(CLOSE.ty - CLOSE.scale * s.lit.cy)}) scale(${CLOSE.scale})` } : {};
  const body = (fill: string) => (line ? BG2 : fill);

  const mist: ReactNode = era === 0 || era === 3
    ? <rect x="0" y="620" width={W} height="210" filter="url(#wp-mist)" mask="url(#wp-mistmask)" opacity={era === 3 ? 0.3 : 0.3} />
    : era === 1 ? <><rect y="696" width={W} height="64" fill="url(#wp-m0)" /><rect y="760" width={W} height="56" fill="url(#wp-m1)" /></>
    : <path d={s.mistLines} {...stroke(0.35, 1)} strokeDasharray="14 10" />;

  return (
    <>
      <Sky era={era} />
      <Stars s={s} era={era} p={p} />
      {era === 1 && mist}
      <g data-wp="flats" {...close}>
        <path d={s.ground} fill={body(p.far)} />
        {line && <path d={s.groundLine} {...stroke(0.6, 1.2)} />}
        {s.blocks.map((b) => (
          <g key={b.shade}>
            <path d={b.fill} fill={body(p.blocks[b.shade] ?? p.far)} />
            {line ? <><path d={b.line} {...stroke(0.8, 1.3)} /><path d={b.winLine} {...stroke(0.4, 0.9)} /></> : <path d={b.win} fill={p.win} />}
          </g>
        ))}
        <path d={s.trees} {...(line ? stroke(0.6, 1.1) : { ...dark, strokeWidth: 1.5 })} />
        <Lit4B s={s} era={era} p={p} />
      </g>
      {era !== 1 && mist}
      <path d={s.hill} fill={body(p.hill)} />
      {line ? <><path d={s.hillLine} {...stroke(0.9, 1.6)} /><path d={s.contours} {...stroke(0.3, 1)} strokeDasharray="10 8" /></> : <path d={s.hillTufts} fill={p.hill} />}
      <g data-wp="tower" {...(line ? stroke(0.9, 1) : { ...dark, strokeWidth: 1.2 })}>
        <path d={s.tower.legs} strokeWidth={line ? 1.6 : 2.4} />
        <path d={s.tower.braces} />
        <path d={s.tower.bars} />
        <path d={s.tower.mast} strokeWidth={line ? 1.3 : 1.6} />
        <path d={s.tower.fixFill} fill={body(p.line)} />
        {line && <path d={s.tower.fix} />}
        <path d={s.hut.fill} fill={body(p.line)} stroke="none" />
        {line && <path d={s.hut.line} />}
        <path d={s.fence} strokeWidth={line ? 0.9 : 1} opacity={line ? 0.7 : 1} />
      </g>
      <Light s={s} c={p.light} era={era} />
      <path d={s.ridge} fill={body(p.ridge)} />
      {line ? <><path d={s.ridgeLine} {...stroke(0.9, 1.6)} /><path d={s.tufts} {...stroke(0.7, 0.9)} /></> : <path d={s.tufts} fill={p.ridge} />}
    </>
  );
}

function render(era: Era): ReactNode {
  const s = buildScene(KIND[era]);
  const p = era === 2 ? PAL[0] : PAL[era];
  return (
    <svg className="wp" data-wp-era={era} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax slice" focusable="false"
      shapeRendering={era === 1 ? 'crispEdges' : undefined}>
      <Defs era={era} s={s} />
      {era === 3
        ? <>
          <rect width={W} height={H} fill="#0e0000" />
          {TEARS.map(([, , dx], i) => <g key={i} clipPath={`url(#wp-t${i})`}><use href="#wp-scene" x={dx} /></g>)}
        </>
        : <Layers era={era} s={s} p={p} />}
    </svg>
  );
}

export function Wallpaper() {
  const era = useGame((g) => eraFor(g.exposure));
  const svg = useMemo(() => render(era), [era]);
  const dark = useDesktop((d) => d.dark4b === 'dark');
  // The light-off is not motion, so reduced motion keeps it; wallpaper.css makes it instant there.
  useEffect(() => {
    if (!dark) return;
    const id = window.setTimeout(() => useDesktop.getState().relight4B(), DARK_4B_MS);
    return () => window.clearTimeout(id);
  }, [dark]);
  return <div className="wallpaper" aria-hidden="true" data-dark4b={dark ? 'true' : undefined}>{svg}</div>;
}
