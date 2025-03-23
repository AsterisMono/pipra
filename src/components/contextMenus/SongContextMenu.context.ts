import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PlaylistId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { createContext, useContext } from 'react';

/**
 * Contexts
 */
export const SelectedSongContext = createContext<SongOutput[]>([]);

export function useSelectedSongs() {
  const selectedSongs = useContext(SelectedSongContext).filter(song => !isNil((song)));
  return selectedSongs;
}

/**
 * Honestly we should use renderKey instead of index to prevent accidentally selecting items with the same index after deletion.
 * However we've set it to deselect everything when clicking outside of a queue item
 * So it probably is fine I guess?
 */
export const SelectedQueueIndexContext = createContext<number[]>([]);
export const CurrentPlaylistContext = createContext<PlaylistId | undefined>(undefined);
