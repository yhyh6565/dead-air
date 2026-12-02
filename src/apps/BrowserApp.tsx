// Browser: the station site, the staff portal and the desk sign-in, with a read-only address bar.
// The page is useDesktop.page. After the last choice the ending pages show here (EndingScreen).
import { useEffect, useRef, useState } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import type { BrowserPage } from '../state/desktopTypes';
import { SITE } from '../data/site';
import { ADDRESS, ArchivePage, HomePage, HrPage, SendPage, SignInPage, type HrValues } from '../public/pages';
import { TeamPage } from './TeamPage';
import { EndingScreen } from '../endings/EndingScreen';
import './apps.css';

const ENDING_PAGE = { missing: 'team', home: 'send', deadair: 'archive' } as const;

export function BrowserApp() {
  const phase = useGame((g) => g.phase);
  const ending = useGame((g) => g.ending);
  const stored = useDesktop((d) => d.page);
  const [hr, setHr] = useState<HrValues>({});
  const viewRef = useRef<HTMLDivElement>(null);
  const inEnding = phase === 'ending';
  const page: BrowserPage = inEnding && ending ? ENDING_PAGE[ending] : stored;

  // A new page starts at the top (the scroll container, not the window).
  useEffect(() => { viewRef.current?.scrollTo?.(0, 0); }, [page]);

  let view: React.ReactNode;
  if (inEnding) view = <EndingScreen />;
  else if (page === 'archive') view = <ArchivePage />;
  else if (page === 'send') view = <SendPage />;
  else if (page === 'hr') view = <HrPage values={hr} setValues={setHr} />;
  else if (page === 'team') view = <TeamPage />;
  else if (page === 'signin') view = <SignInPage />;
  else view = <HomePage />;

  return (
    <div className="browser">
      <div className="browser__bar">
        <input className="browser__address mono" readOnly aria-label={SITE.addressLabel} value={ADDRESS[page]} />
      </div>
      <div className="browser__view" data-surface="public" ref={viewRef} tabIndex={0}>{view}</div>
    </div>
  );
}
