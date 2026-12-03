/**
 * The wallpaper scene as plain path data: a night town, a hill with a radio tower, a grassy ridge.
 * Everything is drawn from one fixed seed, so every build gives the same strings (tests check this).
 * Three kinds of the same geometry: 'smooth' (2026 and 1974), 'snap' (1998, points on a 4-unit grid)
 * and 'rough' (1986, every stroke wobbles a little). No images, no dependency.
 */
export const W = 1600;
export const H = 900;
export const SEED = 0x4b57a1;
export type Kind = 'smooth' | 'snap' | 'rough';

function mulberry32(seed: number) {
  let a = seed | 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const hash = (i: number, s: number) => {
  let h = Math.imul(i ^ s, 0x27d4eb2d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
};
/** 1-D value noise, 0..1. */
function vnoise(x: number, s: number) {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3 - 2 * f);
  return hash(i, s) * (1 - u) + hash(i + 1, s) * u;
}
/** Four octaves of value noise, 0..1. */
const fbm = (x: number, s: number) => {
  let v = 0;
  let a = 0.5;
  let fr = 1;
  for (let o = 0; o < 4; o++) { v += a * vnoise(x * fr, s + o * 131); fr *= 2; a *= 0.5; }
  return v / 0.9375;
};
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const r1 = (n: number) => Math.round(n * 10) / 10;

export interface Block { shade: number; fill: string; line: string; win: string; winLine: string }
export interface Lit { x: number; y: number; w: number; h: number; cx: number; cy: number }
export interface Scene {
  kind: Kind;
  ground: string; groundLine: string;
  /** Star paths in three brightness buckets. */
  stars: string[];
  twinkle: { x: number; y: number; r: number; delay: number; dur: number }[];
  blocks: Block[]; trees: string; lit: Lit;
  hill: string; hillLine: string; contours: string; hillTufts: string;
  ridge: string; ridgeLine: string; tufts: string;
  tower: { x: number; lightY: number; legs: string; braces: string; bars: string; fix: string; fixFill: string; mast: string };
  hut: { fill: string; line: string }; fence: string;
  /** Era 2 only: dashed lines where the mist is. */
  mistLines: string;
}

/** Era 3: the flat block is drawn this much larger, with the lit window of 4B landing at (tx, ty). */
export const CLOSE = { scale: 6, tx: 300, ty: 470 };

const cache = new Map<Kind, Scene>();
export function buildScene(kind: Kind = 'smooth'): Scene {
  const hit = cache.get(kind);
  if (hit) return hit;
  const s = make(kind);
  cache.set(kind, s);
  return s;
}

function make(kind: Kind): Scene {
  const stream = (k: number) => mulberry32((SEED ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0);
  const rough = kind === 'rough';
  const f = (n: number) => (kind === 'snap' ? Math.round(n / 4) * 4 : r1(n));
  const P = (x: number, y: number) => `${f(x)} ${f(y)}`;
  const rj = stream(99);
  const jj = (a: number) => (rough ? (rj() * 2 - 1) * a : 0);
  /** One stroke. In 'rough' it bows and overshoots a little, like a hand-drawn line. */
  const ln = (x1: number, y1: number, x2: number, y2: number) =>
    rough
      ? `M${P(x1 + jj(1), y1 + jj(1))}Q${P((x1 + x2) / 2 + jj(1.8), (y1 + y2) / 2 + jj(1.8))} ${P(x2 + jj(1), y2 + jj(1))}`
      : `M${P(x1, y1)}L${P(x2, y2)}`;
  const rectD = (x: number, y: number, w: number, h: number) => `M${r1(x)} ${r1(y)}h${r1(w)}v${r1(h)}h${r1(-w)}z`;
  const rectL = (x: number, y: number, w: number, h: number) => ln(x, y, x + w, y) + ln(x + w, y, x + w, y + h) + ln(x + w, y + h, x, y + h) + ln(x, y + h, x, y);
  const circ = (cx: number, cy: number, r: number) => `M${r1(cx - r)} ${r1(cy)}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0z`;
  const poly = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => P(x, y)).join('L');

  // ---- Stars: three brightness buckets, a few twinkle.
  const rs = stream(1);
  const buckets: string[] = ['', '', ''];
  const twinkle: Scene['twinkle'] = [];
  for (let i = 0; i < 130; i++) {
    const x = rs() * W;
    const y = 6 + 600 * Math.pow(rs(), 1.7);
    const r = 0.5 + Math.pow(rs(), 3) * 0.9;
    const b = Math.min(2, Math.floor(rs() * 3));
    const tw = rs() < 0.07;
    const delay = r1(rs() * 12);
    const dur = r1(7 + rs() * 6);
    if (tw) { twinkle.push({ x: r1(x), y: r1(y), r: r1(r + 0.3), delay, dur }); continue; }
    buckets[b] += kind === 'snap' ? rectD(Math.round(x / 4) * 4, Math.round(y / 4) * 4, 2, 2) : circ(r1(x), r1(y), r1(r));
  }

  // ---- Ground behind the flats.
  const G = 816;
  const ground = `M-5 ${G}H${W + 5}V${H + 20}H-5z`;
  const groundLine = ln(40, G, 990, G);

  // ---- Flats: four low blocks. 4B is the second floor, sixth window from the left of the first block.
  const specs = [
    { x: 70, w: 262, floors: 3, cols: 8 },
    { x: 372, w: 212, floors: 3, cols: 6 },
    { x: 628, w: 170, floors: 2, cols: 5 },
    { x: 840, w: 122, floors: 2, cols: 3 },
  ];
  const FH = 38, WW = 13, WH = 17, PITCH = 30;
  const rb = stream(2);
  let lit: Lit = { x: 0, y: 0, w: WW, h: WH, cx: 0, cy: 0 };
  const blocks: Block[] = specs.map((b, shade) => {
    const top = G - b.floors * FH - 10;
    let fill = rectD(b.x, top, b.w, G - top + 4) + rectD(b.x - 3, top - 5, b.w + 6, 5);
    let line = rectL(b.x, top, b.w, G - top) + rectL(b.x - 3, top - 5, b.w + 6, 5);
    const nCh = b.w > 200 ? 2 : 1;
    for (let c = 0; c < nCh; c++) {
      const cx = b.x + 14 + rb() * (b.w - 40);
      fill += rectD(cx, top - 21, 9, 16);
      line += rectL(cx, top - 21, 9, 16);
    }
    let win = '';
    let winLine = '';
    const x0 = b.x + (b.w - (b.cols * PITCH - (PITCH - WW))) / 2;
    for (let fl = 0; fl < b.floors; fl++) {
      for (let c = 0; c < b.cols; c++) {
        const x = x0 + c * PITCH;
        const y = G - (fl + 1) * FH + 9;
        if (shade === 0 && fl === 1 && c === 5) { lit = { x: r1(x), y: r1(y), w: WW, h: WH, cx: r1(x + WW / 2), cy: r1(y + WH / 2) }; continue; }
        win += rectD(x, y, WW, WH);
        winLine += rectL(x, y, WW, WH);
      }
    }
    return { shade, fill, line, win, winLine };
  });

  // ---- Bare trees between the blocks.
  const rt = stream(3);
  const treeParts: string[] = [];
  const tree = (x: number, y: number, len: number, ang: number, depth: number) => {
    const x2 = x + Math.sin(ang) * len;
    const y2 = y - Math.cos(ang) * len;
    treeParts.push(ln(x, y, x2, y2));
    if (depth === 0) return;
    const n = rt() < 0.35 ? 3 : 2;
    for (let k = 0; k < n; k++) tree(x2, y2, len * (0.6 + rt() * 0.14), ang + (k - (n - 1) / 2) * (0.5 + rt() * 0.35), depth - 1);
  };
  tree(34, G + 2, 50, 0.05, 4);
  tree(350, G + 2, 32, -0.06, 3);
  tree(606, G + 2, 26, 0.04, 3);

  // ---- Hill on the right with the tower on its shoulder.
  const hillY = (x: number) => 862 - 92 * smooth(560, 1290, x) + 22 * (fbm(x / 150, 5) - 0.5) + 20 * smooth(1420, 1600, x);
  const rh = stream(4);
  const hp: [number, number][] = [];
  for (let x = -8; x <= W + 8; x += 8) hp.push([x, hillY(x) + (rough ? (rh() - 0.5) * 2.4 : 0)]);
  const hillLine = poly(hp);
  const hill = `${hillLine}L${P(W + 8, H + 20)}L${P(-8, H + 20)}z`;
  let contours = '';
  if (rough) {
    for (const off of [18, 40]) {
      const cp: [number, number][] = [];
      for (let x = 640; x <= W; x += 16) cp.push([x, hillY(x) + off + 4 * (fbm(x / 90, off) - 0.5) + jj(1.2)]);
      contours += poly(cp);
    }
  }
  let hillTufts = '';
  for (let x = 640; x < W; x += 14 + rh() * 14) {
    const y = hillY(x);
    const h = 4 + rh() * 7;
    hillTufts += `M${P(x, y + 2)}L${P(x + (rh() - 0.5) * 4, y - h)}L${P(x + 2, y + 2)}`;
  }

  // ---- Radio tower: lattice, tapered, platform with antennas and dishes, a mast and the light.
  const bx = 1340;
  const topY = 236;
  const HW0 = 54, HW1 = 13, HW2 = 5, N = 13;
  const baseY = Math.max(hillY(bx - HW0), hillY(bx + HW0)) + 3;
  const tall = baseY - topY;
  const hw = (y: number) => {
    const t = (baseY - y) / tall;
    return t < 0.75 ? lerp(HW0, HW1, t / 0.75) : lerp(HW1, HW2, (t - 0.75) / 0.25);
  };
  const ys = Array.from({ length: N + 1 }, (_, i) => baseY - (tall * i) / N);
  let legs = '', braces = '', bars = '';
  for (let i = 0; i < N; i++) {
    const ya = ys[i] as number;
    const yb = ys[i + 1] as number;
    const [wa, wb] = [hw(ya), hw(yb)];
    legs += ln(bx - wa, ya, bx - wb, yb) + ln(bx + wa, ya, bx + wb, yb);
    braces += ln(bx - wa, ya, bx + wb, yb) + ln(bx + wa, ya, bx - wb, yb);
    if (i > 0) bars += ln(bx - wa, ya, bx + wa, ya);
  }
  bars += ln(bx - HW2, topY, bx + HW2, topY);
  legs += ln(bx, baseY - 14, bx, topY);
  const yp = ys[9] as number;
  const wp = hw(yp) + 8;
  const yd = ys[6] as number;
  let fix = rectL(bx - wp, yp - 3, wp * 2, 6) + rectL(bx - wp - 6, yp + 3, 5, 20) + rectL(bx + wp + 1, yp + 3, 5, 20) + rectL(bx - 4, yp - 15, 8, 12);
  let fixFill = rectD(bx - wp, yp - 3, wp * 2, 6) + rectD(bx - wp - 6, yp + 3, 5, 20) + rectD(bx + wp + 1, yp + 3, 5, 20) + rectD(bx - 4, yp - 15, 8, 12);
  const dx = bx + hw(yd) + 9;
  fix += circ(dx + 3, yd, 4) + ln(bx + hw(yd), yd, dx, yd);
  fixFill += circ(dx + 3, yd, 4) + rectD(bx + hw(yd) - 1, yd - 1.2, 9, 2.4);
  const mast = ln(bx, topY, bx, topY - 44) + ln(bx - 8, topY - 22, bx + 8, topY - 22) + ln(bx - 5, topY - 34, bx + 5, topY - 34);

  // ---- Hut and fence at the foot.
  const hutY = baseY - 25;
  const hutX = bx - 78;
  const hut = {
    fill: rectD(hutX, hutY, 84, 26) + rectD(hutX - 3, hutY - 5, 90, 5),
    line: rectL(hutX, hutY, 84, 26) + rectL(hutX - 3, hutY - 5, 90, 5) + rectL(hutX + 62, hutY + 8, 10, 18),
  };
  let fence = '';
  const fx0 = bx - 160, fx1 = bx + 190;
  const fy = (x: number) => hillY(x) + 3;
  for (let x = fx0; x <= fx1; x += 16) fence += ln(x, fy(x), x, fy(x) - 17);
  for (const up of [17, 9]) {
    const pts: [number, number][] = [];
    for (let x = fx0; x <= fx1; x += 16) pts.push([x, fy(x) - up]);
    fence += poly(pts);
  }

  // ---- Foreground ridge with grass.
  const ridgeY = (x: number) => 864 - 24 * fbm(x / 230, 9) - 5 * Math.sin(x / 410);
  const rr = stream(5);
  const rp: [number, number][] = [];
  for (let x = -10; x <= W + 10; x += 10) rp.push([x, ridgeY(x) + (rough ? (rr() - 0.5) * 2.4 : 0)]);
  const ridgeLine = poly(rp);
  const ridge = `${ridgeLine}L${P(W + 10, H + 20)}L${P(-10, H + 20)}z`;
  let tufts = '';
  for (let x = 0; x < W; x += 5 + rr() * 6) {
    const y = ridgeY(x);
    const h = 7 + rr() * 15 * (0.4 + fbm(x / 60, 3));
    tufts += `M${P(x, y + 2)}L${P(x + (rr() - 0.5) * 7, y - h)}L${P(x + 2.4, y + 2)}`;
  }

  let mistLines = '';
  if (rough) for (const [y, a, b] of [[706, 80, 980], [738, 40, 1100], [770, 0, 1240]] as [number, number, number][]) for (let x = a; x < b; x += 60) mistLines += ln(x, y + jj(2), x + 36, y + jj(2));

  return {
    kind, ground, groundLine, stars: buckets, twinkle, blocks, trees: treeParts.join(''), lit,
    hill, hillLine, contours, hillTufts, ridge, ridgeLine, tufts,
    tower: { x: bx, lightY: topY - 48, legs, braces, bars, fix, fixFill, mast },
    hut, fence, mistLines,
  };
}
