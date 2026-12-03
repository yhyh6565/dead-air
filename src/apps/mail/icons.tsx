// Inline SVG icons for Mail. Stroke uses currentColor, so every era recolours them.
const PATHS: Record<string, string> = {
  inbox: 'M3 13l2.5-8h13L21 13v6H3zM3 13h5l1 3h6l1-3h5',
  star: 'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.2 2.7 1-5.9-4.3-4.1 5.9-.8z',
  sent: 'M3 11.5L21 4l-7 17-3-7.5z',
  drafts: 'M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13M10 11v6M14 11v6',
  compose: 'M4 20l1-5L16 4l4 4L9 19zM14 6l4 4',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM16 16l5 5',
};

export function Icon({ name, filled = false }: { name: keyof typeof PATHS | string; filled?: boolean }) {
  return (
    <svg className="mail__icon" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={PATHS[name]} />
    </svg>
  );
}
