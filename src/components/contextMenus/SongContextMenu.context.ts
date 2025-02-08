import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PlaylistId } from '~pipra/types/branded';
import { createContext } from 'react';

/**
 * Contexts
 */
export const SelectedSongContext = createContext<SongOutput[]>([]);
export const QueueIndexContext = createContext<number | undefined>(undefined);
export const PlaylistContext = createContext<PlaylistId | undefined>(undefined);
