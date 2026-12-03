import { useEffect, useRef } from 'react';
import { useGame } from '../state/store';
import { useDesktop } from '../state/desktop';
import { useReducedMotion } from '../effects/useReducedMotion';
import { focusFrame } from './WindowLayer';

export const BANNER_MS = 6_000;
export const BANNER_REDUCED_MS = 10_000;

/**
 * One banner at a time, top right. It never takes focus and waits while the screen is locked (a flood).
 * The layer is a polite live region, so the text is announced when it appears.
 */
export function BannerHost() {
  const banner = useDesktop((d) => d.banners[0]);
  const locked = useGame((g) => g.locked);
  const reduced = useReducedMotion();
  // A banner that was already on screen when the lock began stays; a new one waits.
  const started = useRef<string | null>(null);
  if (banner && !locked) started.current = banner.id;
  const show = banner && (!locked || started.current === banner.id);

  useEffect(() => {
    if (!banner || locked) return;
    const id = window.setTimeout(() => useDesktop.getState().dismissBanner(), reduced ? BANNER_REDUCED_MS : BANNER_MS);
    return () => window.clearTimeout(id);
  }, [banner?.id, locked, reduced]); // eslint-disable-line react-hooks/exhaustive-deps

  const press = () => {
    if (!banner) return;
    const d = useDesktop.getState();
    if (banner.folder) d.setFolder(banner.folder);
    if (banner.page) d.setPage(banner.page);
    if (banner.room) d.setChatRoom(banner.room);
    if (banner.note) d.openNote(banner.note);
    else if (d.openWindow(banner.target)) {
      d.focusWindow(banner.target);
      focusFrame(banner.target);
    }
    d.dismissBanner();
  };

  return (
    <div className="banner-layer" data-banner-layer role="status" aria-live="polite">
      {show && banner && (
        <button type="button" tabIndex={-1} className="banner" data-app={banner.app} onClick={press}>
          <span className="banner__app">{banner.app}</span>
          {banner.from && <span className="banner__from">{banner.from}</span>}
          <span className="banner__text">{banner.text}</span>
        </button>
      )}
    </div>
  );
}
