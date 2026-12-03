import './nightWindow.css';

/**
 * "My window, my cat, someone home": flat 4B seen from the street at night. The wallpaper's lit window, up close.
 * One inline SVG, no image files, nothing random. The look follows the desktop era through CSS variables
 * (nightWindow.css reads data-era from the nearest .desktop); with no .desktop around it is the era 0 look.
 * Era 1 shows the dither, era 2 the amber outline, era 3 the standing person behind the cat.
 */
const W = 140;
const H = 170;
// Brick courses: a line every 8 units, joints every 16, shifted on odd rows. Fixed, so the markup never changes.
const BRICKS = (() => {
  let d = '';
  for (let r = 1; r * 8 < H; r++) d += `M0 ${r * 8}H${W}`;
  for (let r = 0; r * 8 < H; r++) for (let x = (r % 2) * 8 + 8; x < W; x += 16) d += `M${x} ${r * 8}v8`;
  return d;
})();

export function NightWindow({ label, className }: { label: string; className?: string }) {
  // Fixed ids keep the markup identical on every render. shortcut: one window on screen at a time; two at once would share ids (harmless, same paint).
  const clip = 'nw-clip';
  const soft = 'nw-soft';
  const dither = 'nw-dith';
  return (
    <svg className={`night-window ${className ?? ''}`} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} focusable="false">
      <defs>
        <clipPath id={clip}><rect width={W} height={H} rx="3" /></clipPath>
        <radialGradient id={soft}><stop offset="0" className="nw-stop" stopOpacity="0.85" /><stop offset="1" className="nw-stop" stopOpacity="0" /></radialGradient>
        {/* Era 1: a coarse dither tile, the way the 1998 wallpaper fakes its glow. */}
        <pattern id={dither} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0h2v2H0zM4 4h2v2H4zM4 0h2v2H4zM0 4h2v2H0z" className="nw-dither-dot" /></pattern>
      </defs>
      <g clipPath={`url(#${clip})`}>
        <rect className="nw-wall" width={W} height={H} />
        <path className="nw-brick" d={BRICKS} />
        {/* stone lintel and sill */}
        <rect className="nw-stone" x="22" y="14" width="96" height="9" />
        <rect className="nw-stone" x="20" y="134" width="100" height="9" />
        {/* the room */}
        <rect className="nw-frame" x="30" y="22" width="80" height="112" />
        <rect className="nw-room" x="36" y="28" width="68" height="106" />
        <g className="nw-glow">
          <circle className="nw-soft" cx="90" cy="76" r="58" fill={`url(#${soft})`} />
          <rect className="nw-dither" x="36" y="28" width="68" height="106" fill={`url(#${dither})`} />
        </g>
        <path className="nw-hatch" d="M37 40H103M37 56H103M37 72H103M37 88H103M37 104H103M37 120H103" />
        {/* curtain edge, left */}
        <path className="nw-curtain" d="M36 28H52C49 52 53 70 48 96C46 112 49 124 47 134H36Z" />
        <path className="nw-fold" d="M43 30C42 60 45 90 42 132M49 32C47 62 50 92 46 132" />
        {/* floor lamp: shade, pole, base */}
        <path className="nw-shade" d="M81 74L85 57H95L99 74Z" />
        <path className="nw-pole" d="M90 74V126M82 127H98" />
        {/* the person, era 3 only (hidden by default), behind the cat */}
        <g className="nw-person">
          <circle cx="79" cy="60" r="7" />
          <path d="M64 134C64 108 66 88 72 76Q79 71 86 76C92 88 94 108 94 134Z" />
        </g>
        {/* Miso on the sill, facing out */}
        <path className="nw-tail" d="M64 132C80 134 84 124 78 116" />
        <path className="nw-cat" d="M42 134C40 118 46 104 56 102C66 104 72 118 70 134ZM48 95L49 82L55 89ZM64 95L63 82L57 89ZM47 96C47 89 51 86 56 86C61 86 65 89 65 96C65 102 61 105 56 105C51 105 47 102 47 96Z" />
        <g className="nw-eyes"><circle cx="52.6" cy="95.5" r="1.3" /><circle cx="59.4" cy="95.5" r="1.3" /></g>
        {/* mullions over everything: the glass is in front of the room */}
        <path className="nw-bars" d="M70 28V134M36 52H104" />
      </g>
    </svg>
  );
}
