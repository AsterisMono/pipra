import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';

export interface DraggableData {
  type: 'song'
  songs: SongOutput[]
}
