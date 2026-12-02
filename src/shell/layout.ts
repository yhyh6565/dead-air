// v7 desktop layout. Windows are fixed: no dragging, no resizing (docs/design-v7-desktop.md section 3).
export type WindowId = 'desk' | 'chat' | 'notes' | 'mail' | 'files' | 'browser';

/** Percent of the stage (the area between the menu bar and the Dock). */
export interface Rect { x: number; y: number; w: number; h: number }

/** Below this width only the Desk window shows, with a best-on-desktop note. */
export const SMALL_SCREEN_PX = 1100;

export const WINDOW_IDS: readonly WindowId[] = ['desk', 'chat', 'notes', 'mail', 'files', 'browser'];

export const LAYOUT: Record<'pre' | 'shift', Record<WindowId, Rect>> = {
  pre: {
    mail: { x: 20, y: 5, w: 60, h: 84 },
    browser: { x: 8, y: 4, w: 84, h: 88 },
    desk: { x: 3, y: 4, w: 61, h: 88 },
    chat: { x: 66, y: 4, w: 31, h: 44 },
    notes: { x: 64, y: 50, w: 33, h: 42 },
    files: { x: 58, y: 46, w: 38, h: 44 },
  },
  shift: {
    desk: { x: 3, y: 4, w: 61, h: 88 },
    chat: { x: 66, y: 4, w: 31, h: 44 },
    notes: { x: 64, y: 50, w: 33, h: 42 },
    mail: { x: 58, y: 40, w: 38, h: 50 },
    files: { x: 58, y: 46, w: 38, h: 44 },
    browser: { x: 8, y: 4, w: 84, h: 88 },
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
