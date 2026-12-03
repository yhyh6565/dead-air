import { useId } from 'react';
import './nightWindow.css';

/**
 * "My window, my cat, someone home": flat 4B seen from the street at night, drawn by hand as paths (no image, no random).
 * Brick wall, scroll-bracket lintel, double-hung sash with a deep sill, a lit room (curtain, floor lamp, door frame),
 * Miso on the inner sill and, in era 3 (faint in era 2), a person in a long coat standing behind the glass.
 * The look follows the desktop era through CSS (nightWindow.css reads data-era from the nearest .desktop);
 * with no .desktop around it (the Home ending) it is the era 0 look.
 */
const W = 300;
const H = 400;

/** Smooth curve through points (quadratic through midpoints). Deterministic. */
const smooth = (p: [number, number][]) => {
  let d = '';
  p.forEach(([x, y], i) => {
    const n = p[i + 1];
    if (i === 0) d += `M${x} ${y}`;
    else if (n) d += `Q${x} ${y} ${(x + n[0]) / 2} ${(y + n[1]) / 2}`;
    else d += `L${x} ${y}`;
  });
  return d;
};
// Right edge of the curtain, top to bottom; the stripes are the same curve scaled across the left-to-edge width.
const EDGE: [number, number][] = [[138, 60], [134, 90], [126, 120], [117, 150], [109, 180], [102, 210], [96, 240], [91, 270], [91, 295], [98, 319]];
const CURTAIN = smooth(EDGE) + 'H77V60Z';
const stripe = (f: number) => smooth(EDGE.map(([x, y]) => [Math.round((77 + f * (x - 77)) * 10) / 10, y] as [number, number]));
const FOLDS = [0.1, 0.22, 0.34, 0.46, 0.58, 0.7, 0.82, 0.93].map(stripe).join('');

// Plaster patches on the brick: fixed blobs.
const CHIPS =
  'M33 150C38 146 46 148 50 154C55 160 52 168 48 174C44 181 38 180 36 172C32 166 30 156 33 150Z' +
  'M42 284C47 280 52 283 51 290C50 298 47 308 42 316C38 320 34 316 36 308C37 300 38 290 42 284Z' +
  'M268 76C274 72 281 76 280 84C279 92 284 98 280 104C275 108 270 100 268 94C265 88 264 80 268 76Z' +
  'M274 228C282 224 292 228 292 236C291 244 286 252 280 254C274 252 270 244 270 236C270 232 271 230 274 228Z' +
  'M258 292C262 290 266 292 265 298C264 303 260 306 257 304C255 300 255 295 258 292Z' +
  'M120 372C126 370 131 373 130 378C128 382 122 383 119 380C117 377 117 374 120 372Z';
const LINTEL_CHIPS =
  'M70 12C82 10 92 14 100 12C108 14 118 18 112 24C102 26 92 22 80 24C72 24 66 18 70 12Z' +
  'M150 18C160 14 172 18 176 24C170 28 160 26 152 26Z' +
  'M214 12C224 10 238 14 246 12C250 18 240 24 230 22C220 24 212 20 214 12Z';
const SILL_CHIPS =
  'M96 340C108 336 122 340 128 346C124 352 110 354 100 352C92 350 90 344 96 340Z' +
  'M178 342C190 338 208 342 214 350C206 356 190 354 180 352C174 348 174 345 178 342Z' +
  'M236 338C244 336 252 340 250 346C244 348 238 346 236 338Z';

// Mirrored scroll bracket (corbel), drawn at the left; the right one is the same shape flipped.
const CORBEL = 'M45 37H64V56C64 66 59 73 53 77H50C46 71 45 64 45 56Z';
const CORBEL_GROOVES = 'M50 40V70M54.5 40V72M59 40V66';

export function NightWindow({ label, className }: { label: string; className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `nw${u}-${n}`;
  const ref = (n: string) => `url(#${id(n)})`;
  return (
    <svg className={`night-window ${className ?? ''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} focusable="false">
      <defs>
        {/* brick joints (two courses) and a coarse tone pattern so the bricks are not all one colour */}
        <pattern id={id('bk')} width="38" height="18" patternUnits="userSpaceOnUse"><path className="nw-mortar" d="M0 0H38M0 9H38M0 0V9M19 9V18" /></pattern>
        <pattern id={id('bt')} width="152" height="72" patternUnits="userSpaceOnUse">
          <path className="nw-tone1" d="M19 0h19v9H19zM95 9h19v9H95zM57 18h19v9H57zM0 27h19v9H0zM114 27h19v9h-19zM76 36h19v9H76zM38 45h19v9H38zM133 54h19v9h-19zM0 63h19v9H0zM95 63h19v9H95z" />
          <path className="nw-tone2" d="M57 0h19v9H57zM133 0h19v9h-19zM0 9h19v9H0zM114 18h19v9h-19zM38 27h19v9H38zM95 36h19v9H95zM19 54h19v9H19zM76 54h19v9H76zM57 63h19v9H57z" />
        </pattern>
        {/* Era 1: Bayer-style ordered dither tiles, 25% and 50% */}
        <pattern id={id('d1')} width="4" height="4" patternUnits="userSpaceOnUse"><path className="nw-dot" d="M0 0h2v2H0z" /></pattern>
        <pattern id={id('d2')} width="4" height="4" patternUnits="userSpaceOnUse"><path className="nw-dot" d="M0 0h2v2H0zM2 2h2v2H2z" /></pattern>
        <radialGradient id={id('rm')} cx="120" cy="165" r="150" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="nw-r0" /><stop offset="0.45" className="nw-r1" /><stop offset="1" className="nw-r2" />
        </radialGradient>
        <radialGradient id={id('gl')} cx="120" cy="168" r="70" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="nw-g" stopOpacity="0.8" /><stop offset="1" className="nw-g" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('glass')}><rect x="77" y="60" width="145" height="259" /></clipPath>
        <clipPath id={id('cur')}><path d={CURTAIN} /></clipPath>
      </defs>

      {/* wall */}
      <rect className="nw-wall" width={W} height={H} />
      <rect fill={ref('bt')} width={W} height={H} />
      <rect fill={ref('bk')} width={W} height={H} />
      <path className="nw-chip" d={CHIPS} />

      {/* lintel with scroll brackets */}
      <rect className="nw-shadow" x="55" y="30" width="192" height="16" />
      <rect className="nw-stone nw-o" x="35" y="10" width="237" height="19" />
      <rect className="nw-stone2 nw-o" x="40" y="28" width="227" height="5" />
      <path className="nw-chip2" d={LINTEL_CHIPS} />
      {[0, 1].map((k) => (
        <g key={k} transform={k ? 'translate(303 0) scale(-1 1)' : undefined}>
          <rect className="nw-stone nw-o" x="41" y="31" width="27" height="6" />
          <path className="nw-stone nw-o" d={CORBEL} />
          <path className="nw-groove" d={CORBEL_GROOVES} />
          <circle className="nw-stone2 nw-o" cx="56" cy="62" r="5" />
        </g>
      ))}

      {/* window case: outer frame, inner step, the opening */}
      <rect className="nw-stone nw-o" x="67" y="45" width="167" height="284" />
      <rect className="nw-stone2 nw-o" x="72" y="52" width="157" height="272" />
      <rect className="nw-dark nw-o" x="77" y="60" width="145" height="259" />

      <g clipPath={ref('glass')}>
        {/* the room: ceiling, wall, crown molding, floor edge, door frame */}
        <rect className="nw-grad" x="77" y="60" width="145" height="259" fill={ref('rm')} />
        <g className="nw-bands"><ellipse className="nw-b1" cx="125" cy="170" rx="120" ry="140" /><ellipse className="nw-b2" cx="125" cy="170" rx="80" ry="100" /><ellipse className="nw-b3" cx="123" cy="165" rx="42" ry="50" /></g>
        <rect className="nw-ceil nw-o" x="77" y="60" width="145" height="14" />
        <rect className="nw-crown nw-o" x="77" y="74" width="145" height="6" />
        <rect className="nw-base nw-o" x="77" y="304" width="145" height="12" />
        <rect className="nw-door nw-o" x="210" y="116" width="14" height="190" />
        <path className="nw-doorline" d="M210 116V306M214 120H224" />
        <g className="nw-glow"><rect fill={ref('gl')} x="77" y="60" width="145" height="259" /><rect className="nw-dither" fill={ref('d2')} x="77" y="90" width="90" height="170" /></g>
        <rect className="nw-dither nw-vig" fill={ref('d1')} x="77" y="60" width="145" height="259" />

        {/* floor lamp: pole with turned knobs, base, flared shade (the curtain hides its left side) */}
        <path className="nw-pole" d="M120 182V252" />
        <ellipse className="nw-pole2" cx="120" cy="187" rx="4" ry="3" />
        <ellipse className="nw-pole2" cx="120" cy="207" rx="3" ry="2.5" />
        <ellipse className="nw-pole2" cx="120" cy="232" rx="3" ry="2.5" />
        <ellipse className="nw-pole2" cx="120" cy="254" rx="10" ry="3" />
        <rect className="nw-pole2" x="117.5" y="176" width="5" height="7" />
        <path className="nw-shade nw-o" d="M115 134H126L139 172C139 178 103 178 103 172Z" />
        <path className="nw-rib" d="M118 135L112 174M121 135L119 176M124 135L126 176M127 135L134 174" />
        <ellipse className="nw-rim" cx="121" cy="172.5" rx="17" ry="4" />

        {/* the person (era 3; faint in era 2), standing behind the glass, face in shadow */}
        <g className="nw-person">
          <path className="nw-body nw-o" d="M171 141L160 146C153 149 149 153 148 161C146 175 145 185 144 195C143 210 141 222 139.5 232L141 238C140 245 142 251 146 253L145 256C145 276 144 296 142 315H207C205 296 204 276 205 256L210 253C214 252 214 246 213 240L216 235C215 225 214 215 213 204C212 190 211 178 209 168C208 158 205 150 198 146L186 141Z" />
          <path className="nw-body nw-o" d="M167 122C165 108 172 103 178 103C186 102 191 106 191 114C192 118 190 122 189 126C189 131 185 135 178 135C171 135 168 130 167 122ZM172 130H184V146H172Z" />
          <path className="nw-body nw-o" d="M166.5 116C165 107 169 102 175 101C177 99 181 99 183 101C188 100 192 105 191.5 112L192 117C190 111 188 108 184 107C179 109 172 108 169 110C168 112 167 114 166.5 116Z" />
          <path className="nw-body" d="M171 104L168 98L175 101ZM179 100L181 95L185 101ZM187 103L192 100L191 108Z" />
          <path className="nw-collar nw-o" d="M160 147L163 136L172 132L175 144L170 151ZM197 147L194 136L185 132L182 144L187 151Z" />
          <path className="nw-edge" d="M165 148L156 161L170 183L181 181L172 153M191 148L200 161L189 182M181 182L183 262M153 170L150 236M203 170L207 236M148 211Q178 217 211 210M146 258H162M194 258H206" />
          <path className="nw-cuff nw-o" d="M138.5 224H149L150 233H139ZM207 224H217L218 233H208Z" />
          <path className="nw-belt nw-o" d="M148 209Q178 215 211 208V216Q178 223 148 217Z" />
          <rect className="nw-buckle" x="176" y="211" width="6" height="7" />
          <circle className="nw-btn" cx="181" cy="190" r="1.6" /><circle className="nw-btn" cx="182" cy="200" r="1.6" />
        </g>

        {/* curtain, in front of the lamp's left side */}
        <path className="nw-curtain nw-o" d={CURTAIN} />
        <g clipPath={ref('cur')}><path className="nw-fold" d={FOLDS} /></g>
        <path className="nw-curedge" d={smooth(EDGE)} />

        {/* inner sill, then Miso */}
        <rect className="nw-isill nw-o" x="77" y="316" width="145" height="4" />
        <path className="nw-tail" d="M91 315C88 321 100 322 112 321C120 320 126 320 128 316" />
        <path className="nw-cat nw-o" d="M112 271C104 280 96 290 94 301C92 309 90 313 91 316H126C127 310 129 300 129 289C129 282 129 277 127 271Z" />
        <path className="nw-cat nw-o" d="M110 270L111 257L117 263C119 262 122 262 124 263L130 257L131 270C131 276 126 280 120.5 280C115 280 110 276 110 270Z" />
        <path className="nw-ear" d="M112.5 261L116 265L112.5 267ZM128.5 261L125 265L128.5 267Z" />
        <path className="nw-leg" d="M118 291V316M96 300C98 308 99 312 100 316" />
        <g className="nw-eyes"><path d="M113.3 268.2Q115.6 266.4 118 268.2Q115.6 270 113.3 268.2ZM123 268.2Q125.4 266.4 127.7 268.2Q125.4 270 123 268.2Z" /></g>
        <path className="nw-nose" d="M119.2 272H121.8L120.5 273.6Z" />
        <path className="nw-whisk" d="M115 273.5L101 271M115 274.5L101 276M115.5 275.2L103 280M126 273.5L140 271M126 274.5L140 276M125.5 275.2L138 280" />

        {/* the sash: stiles, meeting rail, glass glints. In front of the person. */}
        <rect className="nw-rail nw-o" x="77" y="187" width="145" height="12" />
        <path className="nw-railhi" d="M77 188H222" />
        <path className="nw-stile" d="M79 60V319M220 60V319" />
        <path className="nw-glint" d="M180 60L222 60L222 90ZM88 200L110 200L88 230Z" />
      </g>

      {/* sill and its feet */}
      <rect className="nw-stone2 nw-o" x="50" y="364" width="38" height="13" />
      <rect className="nw-stone2 nw-o" x="212" y="364" width="38" height="13" />
      <rect className="nw-stone nw-o" x="41" y="333" width="218" height="27" />
      <rect className="nw-stone2 nw-o" x="45" y="360" width="210" height="6" />
      <rect className="nw-stone2 nw-o" x="72" y="324" width="157" height="9" />
      <path className="nw-chip2" d={SILL_CHIPS} />
    </svg>
  );
}
