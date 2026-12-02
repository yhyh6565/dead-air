// Dock icons: inline SVG in currentColor, drawn for this project. Nothing borrowed from a real system.
import type { ReactElement } from 'react';

export type DockId = 'mail' | 'browser' | 'desk' | 'chat' | 'notes' | 'files' | 'trash';

const svg = (children: ReactElement | ReactElement[]): ReactElement => (
  <svg viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const ICONS: Record<DockId, ReactElement> = {
  mail: svg([<rect key="a" x="4" y="8" width="24" height="16" rx="2" />, <path key="b" d="M5 10l11 8 11-8" />]),
  browser: svg([<circle key="a" cx="16" cy="16" r="11" />, <path key="b" d="M5 16h22M16 5c4 4 4 18 0 22M16 5c-4 4-4 18 0 22" />]),
  desk: svg([<rect key="a" x="4" y="6" width="24" height="14" rx="2" />, <path key="b" d="M12 26h8M16 20v6" />, <circle key="c" cx="16" cy="13" r="2" fill="currentColor" stroke="none" />]),
  chat: svg(<path d="M5 7h22v14H15l-6 5v-5H5z" />),
  notes: svg([<path key="a" d="M8 4h12l5 5v19H8z" />, <path key="b" d="M12 15h9M12 20h9" />]),
  files: svg(<path d="M4 9h8l3 3h13v14H4z" />),
  trash: svg([<path key="a" d="M7 9h18M13 9V6h6v3M9 9l1 18h12l1-18" />, <path key="b" d="M14 14v8M18 14v8" />]),
};
