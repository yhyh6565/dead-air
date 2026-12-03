import { useId } from 'react';
import './nightWindow.css';

/**
 * "My window, my cat, someone home": flat 4B seen from the street at night, drawn by hand as paths (no image, no random).
 * Coordinates follow the reference picture on a 600x800 grid. Brick wall, scroll-bracket lintel, double-hung sash with a deep sill,
 * a lit room (curtain, table lamp, door frame), Miso on the inner sill and, in era 3 (faint in era 2), a person in a long coat.
 * The look follows the desktop era through CSS (nightWindow.css reads data-era from the nearest .desktop);
 * with no .desktop around it (the Home ending) it is the era 0 look.
 */
const W = 600;
const H = 800;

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
// Right edge of the curtain (the tie-back sweep), top to bottom; stripes are the same curve scaled toward the left edge.
const EDGE: [number, number][] = [[277, 120], [271, 150], [257, 200], [240, 255], [224, 305], [213, 355], [205, 410], [199, 470], [194, 540], [192, 632]];
const CURTAIN = smooth(EDGE) + 'H156V120Z';
const stripe = (f: number) => smooth(EDGE.map(([x, y]) => [Math.round((156 + f * (x - 156)) * 10) / 10, y] as [number, number]));
const FOLDS = [0.12, 0.26, 0.4, 0.54, 0.68, 0.82, 0.93].map(stripe).join('');

// Brick tones: 42x19 bricks, every second course shifted by half a brick (staggered).
const tone = (pick: (k: number) => boolean) => {
  let d = '';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (pick((r * 5 + c * 3) % 7)) d += `M${c * 42 + (r % 2 ? 21 : 0)} ${r * 19}h41v18h-41z`;
  return d;
};
const TONE1 = tone((k) => k < 2);
const TONE2 = tone((k) => k === 3 || k === 5);

// Peeling plaster: fixed blobs.
const CHIPS =
  'M72 306C82 300 96 304 102 316C108 328 104 342 98 352C92 362 80 358 74 348C66 336 64 316 72 306Z' +
  'M92 556C102 548 110 556 108 570C106 586 98 600 92 606C84 612 76 628 70 640C62 650 58 640 64 624C70 606 72 590 80 574C84 566 88 560 92 556Z' +
  'M524 140C536 134 548 140 552 152C558 164 566 170 562 184C558 196 564 204 556 210C548 214 540 202 536 192C528 182 518 170 520 156C520 148 522 144 524 140Z' +
  'M548 454C560 450 574 452 584 460C586 470 580 480 572 488C566 498 556 504 546 502C540 494 546 486 548 474C546 466 544 458 548 454Z';
const LINTEL_CHIPS =
  'M130 26C146 22 164 28 176 26C190 28 204 36 196 44C180 48 164 42 148 46C134 46 124 36 130 26Z' +
  'M300 34C320 30 346 34 354 42C346 50 322 48 304 50Z' +
  'M420 24C436 20 464 26 480 24C488 34 470 44 452 42C436 46 418 38 420 24Z';
const SILL_CHIPS =
  'M170 676C196 670 232 676 244 686C236 698 206 700 184 698C168 694 160 684 170 676Z' +
  'M350 684C376 676 420 682 436 698C420 706 388 704 364 702C346 698 340 690 350 684Z' +
  'M452 674C468 672 484 678 480 688C470 692 458 690 452 674Z';

// Carved corbel under the lintel (left one, x 80-133): cap block, three stacked scrolls, shaft, ring and three drops. The right one is mirrored.
const CORBEL_SHAFT = 'M88 76H126L124 132H90Z';
const CORBEL_SCROLLS = 'M88 80C88 74 100 74 100 80V96C100 100 88 100 88 96ZM101 80C101 74 113 74 113 80V96C113 100 101 100 101 96ZM114 80C114 74 126 74 126 80V96C126 100 114 100 114 96Z';
const CORBEL_DROPS = 'M90 140H100V150C100 155 90 155 90 150ZM103 140H113V150C113 155 103 155 103 150ZM116 140H126V150C126 155 116 155 116 150Z';
const CORBEL_GROOVES = 'M101 100V131M113 100V131M88 112H126M89 122H125';

// The figure: one silhouette, head to hem (soft rounded hair tufts, natural neck, sloped shoulders). Centre line x = 358.
const BODY =
  'M343 258C337 250 334 242 334 232C333 222 338 212 346 211C348 206 356 203 361 207C366 203 375 205 378 212C383 218 384 228 381 239C380 247 378 254 374 259L373 272' +
  'C388 279 402 285 410 297C415 330 420 380 423 420L426 442L427 458C426 476 425 494 421 504C417 509 412 507 411 499L410 478' +
  'C412 520 414 560 418 590C422 606 426 620 429 632H288C291 620 296 604 299 590C303 560 304 520 305 478L305 499C304 507 299 509 295 504C291 494 290 476 289 458L290 442' +
  'L293 420C296 380 301 330 306 297C314 285 328 279 343 272Z';
const LAPEL = 'M343 270L320 288L318 296L330 300L340 340L352 392L359 392L359 292Z';
const LAPEL_EDGE = 'M332 300L342 340L352 390M343 272L322 290';

export function NightWindow({ label, className }: { label: string; className?: string }) {
  const u = useId().replace(/[^a-zA-Z0-9]/g, '');
  const id = (n: string) => `nw${u}-${n}`;
  const ref = (n: string) => `url(#${id(n)})`;
  const mirror = 'translate(716 0) scale(-1 1)';
  return (
    <svg className={`night-window ${className ?? ''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} focusable="false">
      <defs>
        <pattern id={id('bk')} width="84" height="38" patternUnits="userSpaceOnUse"><path className="nw-mortar" d="M0 0H84M0 19H84M0 0V19M42 0V19M21 19V38M63 19V38" /></pattern>
        <pattern id={id('bt')} width="168" height="76" patternUnits="userSpaceOnUse"><path className="nw-tone1" d={TONE1} /><path className="nw-tone2" d={TONE2} /></pattern>
        {/* Era 1: Bayer-style ordered dither tiles, 25% and 50% */}
        <pattern id={id('d1')} width="4" height="4" patternUnits="userSpaceOnUse"><path className="nw-dot" d="M0 0h2v2H0z" /></pattern>
        <pattern id={id('d2')} width="4" height="4" patternUnits="userSpaceOnUse"><path className="nw-dot" d="M0 0h2v2H0zM2 2h2v2H2z" /></pattern>
        <radialGradient id={id('rm')} cx="248" cy="330" r="300" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="nw-r0" /><stop offset="0.4" className="nw-r1" /><stop offset="1" className="nw-r2" />
        </radialGradient>
        <radialGradient id={id('gl')} cx="246" cy="340" r="130" gradientUnits="userSpaceOnUse">
          <stop offset="0" className="nw-g" stopOpacity="0.85" /><stop offset="1" className="nw-g" stopOpacity="0" />
        </radialGradient>
        <clipPath id={id('glass')}><rect x="154" y="120" width="290" height="518" /></clipPath>
        <clipPath id={id('cur')}><path d={CURTAIN} /></clipPath>
      </defs>

      {/* wall */}
      <rect className="nw-wall" width={W} height={H} />
      <rect fill={ref('bt')} width={W} height={H} />
      <rect fill={ref('bk')} width={W} height={H} />
      <path className="nw-chip" d={CHIPS} />

      {/* lintel: slab, cap, shadow underneath */}
      <rect className="nw-shadow" x="100" y="56" width="420" height="44" />
      <rect className="nw-stone nw-o" x="69" y="20" width="476" height="38" />
      <rect className="nw-stone2 nw-o" x="76" y="56" width="462" height="9" />
      <path className="nw-chip2" d={LINTEL_CHIPS} />

      {/* window case: outer jambs, inner frame, the opening */}
      <rect className="nw-stone nw-o" x="107" y="100" width="386" height="568" />
      <rect className="nw-stone2 nw-o" x="134" y="104" width="335" height="544" />
      <rect className="nw-dark nw-o" x="154" y="120" width="290" height="518" />

      {/* scroll corbels under the lintel */}
      {[0, 1].map((k) => (
        <g key={k} transform={k ? 'translate(608 0) scale(-1 1)' : undefined}>
          <rect className="nw-stone2 nw-o" x="80" y="63" width="53" height="9" />
          <path className="nw-stone nw-o" d={CORBEL_SHAFT} />
          <path className="nw-stone2 nw-o" d={CORBEL_SCROLLS} />
          <path className="nw-groove" d={CORBEL_GROOVES} />
          <rect className="nw-stone2 nw-o" x="86" y="132" width="42" height="8" />
          <path className="nw-stone2 nw-o" d={CORBEL_DROPS} />
        </g>
      ))}

      <g clipPath={ref('glass')}>
        {/* the room: ceiling, wall, crown molding, door frame */}
        <rect className="nw-grad" x="154" y="120" width="290" height="518" fill={ref('rm')} />
        <g className="nw-bands"><ellipse className="nw-b1" cx="250" cy="340" rx="240" ry="280" /><ellipse className="nw-b2" cx="250" cy="340" rx="160" ry="200" /><ellipse className="nw-b3" cx="246" cy="330" rx="84" ry="100" /></g>
        <rect className="nw-ceil nw-o" x="154" y="120" width="290" height="30" />
        <rect className="nw-crown nw-o" x="154" y="150" width="290" height="10" />
        <rect className="nw-door nw-o" x="421" y="237" width="23" height="395" />
        <path className="nw-doorline" d="M424 237V632M424 242H444" />
        <rect className="nw-base nw-o" x="154" y="618" width="290" height="14" />
        <g className="nw-glow"><rect fill={ref('gl')} x="154" y="120" width="290" height="518" /><rect className="nw-dither" fill={ref('d2')} x="154" y="200" width="180" height="340" /></g>
        <rect className="nw-dither nw-vig" fill={ref('d1')} x="154" y="120" width="290" height="518" />

        {/* sash: meeting rail (behind the lamp) */}
        <rect className="nw-rail nw-o" x="154" y="378" width="290" height="14" />
        <path className="nw-railhi" d="M154 380H444" />

        {/* table lamp: turned stem, flared pleated shade (the curtain edge hides its left side) */}
        <path className="nw-pole" d="M238 358V512" />
        <ellipse className="nw-pole2" cx="238" cy="366" rx="8" ry="5" />
        <path className="nw-pole2" d="M232 372C230 380 232 386 238 388C244 386 246 380 244 372Z" />
        <ellipse className="nw-pole2" cx="238" cy="404" rx="6" ry="4" />
        <ellipse className="nw-pole2" cx="238" cy="440" rx="5" ry="3.5" />
        <path className="nw-pole2" d="M233 470C231 480 233 486 238 488C243 486 245 480 243 470Z" />
        <ellipse className="nw-pole2" cx="238" cy="505" rx="9" ry="4" />
        <path className="nw-shade nw-o" d="M241 267H262L282 348C284 358 210 360 210 348Z" />
        <path className="nw-rib" d="M246 268L232 350M252 268L248 352M258 268L266 352M262 268L282 346" />
        <ellipse className="nw-rim" cx="246" cy="350" rx="35" ry="8" />

        {/* the person (era 3; faint in era 2): short tousled hair, sloped shoulders, long trench coat */}
        <g className="nw-person">
          <path className="nw-body nw-o" d={BODY} />
          <path className="nw-collar nw-o" d={LAPEL} />
          <path className="nw-collar nw-o" d={LAPEL} transform={mirror} />
          <path className="nw-edge" d={LAPEL_EDGE} />
          <path className="nw-edge" d={LAPEL_EDGE} transform={mirror} />
          <path className="nw-edge" d="M358 392V630M308 318C304 370 298 410 294 440M408 318C412 370 418 410 422 440M304 478C302 540 296 600 292 628M412 478C414 540 420 600 424 628M335 214C340 210 346 211 349 216M362 210C368 208 373 210 376 215" />
          <path className="nw-edge" d="M304 466Q358 474 412 466" />
          <path className="nw-cuff nw-o" d="M284 442H302L303 458H285ZM414 442H432L431 458H413Z" />
          <circle className="nw-btn" cx="348" cy="396" r="3" /><circle className="nw-btn" cx="368" cy="396" r="3" />
          <circle className="nw-btn" cx="348" cy="430" r="3" /><circle className="nw-btn" cx="368" cy="430" r="3" />
        </g>

        {/* curtain, in front of the lamp's left side */}
        <path className="nw-curtain nw-o" d={CURTAIN} />
        <g clipPath={ref('cur')}><path className="nw-fold" d={FOLDS} /></g>
        <path className="nw-curedge" d={smooth(EDGE)} />

        {/* inner sill, then Miso */}
        <rect className="nw-isill nw-o" x="154" y="632" width="290" height="8" />
        <path className="nw-tail" d="M186 629C174 633 182 637 206 637C232 637 254 636 258 628" />
        <path className="nw-cat nw-o" d="M226 550C206 556 188 572 182 596C178 612 180 624 184 632H252C252 620 252 604 251 588C250 572 250 560 249 550Z" />
        <path className="nw-cat nw-o" d="M223 522L226 510L235 518C239 517 244 517 248 518L257 510L260 522C262 534 257 546 249 551C241 554 231 552 227 546C222 540 221 530 223 522Z" />
        <path className="nw-ear" d="M227 516L230 513L233 519ZM256 516L253 513L250 519Z" />
        <path className="nw-leg" d="M229 574V632M245 570V632M192 596C204 594 218 606 222 622C223 628 224 630 226 632" />
        <g className="nw-eyes"><ellipse cx="232" cy="534" rx="3.6" ry="2.6" /><ellipse cx="251" cy="534" rx="3.6" ry="2.6" /></g>
        <path className="nw-nose" d="M239.5 541H244L241.8 544Z" />
        <path className="nw-whisk" d="M236 543L214 540M236 545L214 548M236 546L216 556M247 543L269 540M247 545L269 548M247 546L267 556" />

        {/* sash stiles and glass glints, in front */}
        <path className="nw-stile" d="M158 120V638M440 120V638" />
        <path className="nw-glint" d="M360 120L444 120L444 180ZM170 400L220 400L170 460Z" />
      </g>

      {/* sill and its feet */}
      <rect className="nw-stone2 nw-o" x="94" y="716" width="47" height="38" />
      <rect className="nw-stone2 nw-o" x="449" y="716" width="46" height="38" />
      <rect className="nw-stone nw-o" x="83" y="665" width="435" height="52" />
      <rect className="nw-stone2 nw-o" x="90" y="714" width="420" height="8" />
      <rect className="nw-stone2 nw-o" x="130" y="648" width="340" height="18" />
      <path className="nw-chip2" d={SILL_CHIPS} />
    </svg>
  );
}
