import { useMemo } from 'react';
import { useGame } from '../../state/store';
import { useDesktop } from '../../state/desktop';
import { fileKeys, roomCountKey, roomOf } from '../../state/chatFeed';
import { ROOMS, type RoomId } from '../../state/desktopTypes';

/** Lines per room (scripted, bursts, echoes and delivered file cards). */
export function useRoomCounts(): Record<RoomId, number> {
  const s = useGame(roomCountKey);
  const notes = useDesktop((d) => d.notes);
  return useMemo(() => {
    const n = s.split(',').map(Number);
    const c = Object.fromEntries(ROOMS.map((r, i) => [r, n[i] ?? 0])) as Record<RoomId, number>;
    for (const k of fileKeys(notes)) c[roomOf(k)]++;
    return c;
  }, [s, notes]);
}

/** Lines not yet read in one room. */
export const unreadIn = (counts: Record<RoomId, number>, read: Partial<Record<RoomId, number>>, r: RoomId) => Math.max(0, counts[r] - (read[r] ?? 0));

/** Unread lines over all rooms (the Dock badge). */
export const totalUnread = (counts: Record<RoomId, number>, read: Partial<Record<RoomId, number>>) => ROOMS.reduce((a, r) => a + unreadIn(counts, read, r), 0);
