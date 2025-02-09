import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PlaylistId } from '~pipra/types/branded';

export type DraggableData = {
  type: 'playlistTableRow'
  songs: SongOutput[]
} | {
  type: 'queueItem'
  songs: SongOutput[]
  queueIndex: number
};

export type DroppableData = {
  type: 'playlistItem'
  playlistId: PlaylistId
} | {
  type: 'playlistTableRow'
  playlistId: PlaylistId
  thisRowIndex: number
} | {
  type: 'queueItem'
  queueIndex: number
} | {
  type: 'emptyQueue'
};

export const droppableAccepts: Record<DroppableData['type'], DraggableData['type'][]> = {
  playlistItem: ['playlistTableRow', 'queueItem'],
  playlistTableRow: ['playlistTableRow', 'queueItem'],
  queueItem: ['playlistTableRow', 'queueItem'],
  emptyQueue: ['playlistTableRow'],
};
