/** Static wallpaper: a gradient per era (CSS) and, in the last era, one inline SVG of a lit window. */
export function Wallpaper() {
  return (
    <div className="wallpaper" aria-hidden="true">
      <svg className="wallpaper__window" viewBox="0 0 120 160" focusable="false">
        <rect x="6" y="6" width="108" height="148" fill="none" stroke="currentColor" strokeWidth="4" />
        <rect x="16" y="16" width="88" height="128" fill="currentColor" opacity="0.5" />
        <path d="M60 16v128M16 80h88" stroke="currentColor" strokeWidth="3" />
        <path d="M34 144c0-14 8-24 20-24s20 10 20 24z" fill="#140000" />
        <path d="M36 122l4-10 6 6M72 122l-4-10-6 6" fill="#140000" />
      </svg>
    </div>
  );
}
