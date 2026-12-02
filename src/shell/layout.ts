// v7 desktop layout. Windows are fixed: no dragging, no resizing (docs/design-v7-desktop.md section 3).
export type WindowId = 'desk' | 'chat' | 'notes' | 'mail' | 'files' | 'browser';

/** Percent of the stage (the area between the menu bar and the Dock). */
export interface Rect { x: number; y: number; w: number; h: number }

/** Below this width only the Desk window shows, with a best-on-desktop note. */
export const SMALL_SCREEN_PX = 1100;

export const WINDOW_IDS: readonly WindowId[] = ['desk', 'chat', 'notes', 'mail', 'files', 'browser'];

export const LAYOUT: Record<'pre' | 'shift', Record<WindowId, Rect>> = {
  pre: {
    mail: { x: 22, y: 8, w: 56, h: 64 },
    browser: { x: 10, y: 6, w: 80, h: 74 },
    desk: { x: 5, y: 6, w: 58, h: 66 },
    chat: { x: 66, y: 6, w: 28, h: 30 },
    notes: { x: 64, y: 38, w: 30, h: 44 },
    files: { x: 60, y: 44, w: 34, h: 36 },
  },
  shift: {
    desk: { x: 5, y: 6, w: 58, h: 66 },
    chat: { x: 66, y: 6, w: 28, h: 30 },
    notes: { x: 64, y: 38, w: 30, h: 44 },
    mail: { x: 60, y: 48, w: 34, h: 34 },
    files: { x: 60, y: 44, w: 34, h: 36 },
    browser: { x: 10, y: 6, w: 80, h: 74 },
  },
};

const inside = (a: Rect, b: Rect) => a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h;

/**
 * Open windows that lie fully inside a window stacked above them. They are rendered `inert`
 * so keyboard focus never lands in something nobody can see.
 * shortcut: only a single covering window counts, not a union of several; upgrade if layouts overlap in pieces.
 */
export function coveredWindows(open: WindowId[], z: WindowId[], layout: Record<WindowId, Rect>): WindowId[] {
  return open.filter((id) => {
    const above = z.slice(z.indexOf(id) + 1).filter((o) => open.includes(o));
    return above.some((o) => inside(layout[id], layout[o]));
  });
}
