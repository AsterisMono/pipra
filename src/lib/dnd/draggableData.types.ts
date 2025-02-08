import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PlaylistId } from '~pipra/types/branded';

export interface DraggableData {
  type: 'song'
  songs: SongOutput[]
}

export type DroppableData = ({
  type: 'playlist'
  accepts: ['song']
  playlistId: PlaylistId
} | {
  type: 'disableDrop'
});
