import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PlaylistId } from '~pipra/types/branded';

export type DraggableEntity = 'song';

export interface DraggableData {
  type: 'song'
  songs: SongOutput[]
}

export type DroppableData = {
  type: 'playlistItem'
  accepts: ['song']
  playlistId: PlaylistId
} | {
  type: 'playlistTableRow'
  accepts: ['song']
  playlistId: PlaylistId
  thisRowIndex: number
};
