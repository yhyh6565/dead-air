// v7 desktop contract: types shared by the shell, the apps and the bridge. Changed only by the parent.
import type { Era } from './era';
import type { WindowId } from '../shell/layout';

export type NoteId = 'nd01' | 'nd02' | 'nd03' | 'nd04' | 'nd05' | 'nd06' | 'nd07';
export type NotePlace = 'mail' | 'chat' | 'downloads' | 'trash';
export type BrowserPage = 'home' | 'archive' | 'send' | 'hr' | 'team' | 'signin';
export type Folder = 'downloads' | 'trash';
/** Chat rooms: the channel, two deactivated senders' files, Vic's direct messages and a colleague's burst room. */
export type RoomId = 'night-desk' | 'R' | 'K' | 'Vic' | 'Dana' | 'Theo';
export const ROOMS: readonly RoomId[] = ['night-desk', 'R', 'K', 'Vic', 'Dana', 'Theo'];

/** at = shift minute it arrived. empty = 0 KB (R.'s file after it was deleted). */
export interface NoteRecord { at: number; place: NotePlace; seen: boolean; empty?: boolean }

export interface Banner {
  id: string;
  app: 'Chat' | 'Mail' | 'Files' | 'Trash' | 'Directory';
  /** Sender line, for example 'R. (deactivated)'. */
  from?: string;
  text: string;
  /** Window to bring forward when the banner is pressed. */
  target: WindowId;
  folder?: Folder;
  page?: BrowserPage;
  /** Open this note in Notes on press. Becomes a Files banner while R.'s page is on screen. */
  note?: NoteId;
  /** Chat banners: the room to open. */
  room?: RoomId;
}

export interface DesktopState {
  open: WindowId[];
  /** Back to front. A permutation of `open`. */
  z: WindowId[];
  refused: { id: WindowId; at: number } | null;
  folder: Folder;
  /** The one Browser page value. The bridge sets it from phase changes; the Browser sets it on navigation. */
  page: BrowserPage;
  noteOpen: NoteId | null;
  notes: Partial<Record<NoteId, NoteRecord>>;
  /** R.'s file (nd06): counts of opens and closes, and whether it was deleted. */
  handoff: { opens: number; closes: number; gone: boolean };
  /** Queue; the first one is shown. */
  banners: Banner[];
  /** The room open in Chat, and how many lines of each room have been read. */
  chatRoom: RoomId;
  chatRead: Partial<Record<RoomId, number>>;
  /** The lit 4B window in the wallpaper: goes 'dark' once when the Address row is confirmed, then 'done'. */
  dark4b: 'idle' | 'dark' | 'done';

  openWindow(id: WindowId): boolean;
  focusWindow(id: WindowId): void;
  /** False when refused ("Not now."). */
  closeWindow(id: WindowId, era: Era): boolean;
  setFolder(f: Folder): void;
  setPage(p: BrowserPage): void;
  setChatRoom(r: RoomId): void;
  /** Mark a room read up to `n` lines. */
  markChatRead(r: RoomId, n: number): void;
  /** False when refused or not allowed yet. `now` is for tests. */
  openNote(id: NoteId, now?: number): boolean;
  deliverNote(id: NoteId, opts?: { silent?: boolean }): void;
  pushBanner(b: Omit<Banner, 'id'>): void;
  dismissBanner(): void;
  /** First call only: 4B goes dark. Later calls do nothing. */
  darken4B(): void;
  relight4B(): void;
  /** Retry: keep notes, handoff and windows; clear banners and refusal. */
  resetForShift(): void;
  /** New shift: everything. */
  resetAll(): void;
}
