import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PlaylistId } from '~pipra/types/branded';
import { createContext } from 'react';

/**
 * Contexts
 */
export const SelectedSongContext = createContext<SongOutput[]>([]);
export const SelectedQueueIndexContext = createContext<number[]>([]);
export const CurrentPlaylistContext = createContext<PlaylistId | undefined>(undefined);
