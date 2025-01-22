import { z } from 'zod';
import { isUuid, type SongId, type Uuid } from '~pipra/types/branded';

const NowPlayingStateSchema = z.object({
  playState: z.enum(['playing', 'paused', 'stopped']),
  queue: z.array(z.object({
    songId: z.custom<SongId>(isUuid),
    renderKey: z.custom<Uuid>(isUuid),
  })),
  queueIndex: z.number(),
  repeat: z.enum(['none', 'all', 'one']),
});
export type NowPlayingState = z.infer<typeof NowPlayingStateSchema>;

const AudioProgressStateSchema = z.object({
  elapsed: z.number(),
  duration: z.number(),
  seekTo: z.number().optional(),
});
export type AudioProgressState = z.infer<typeof AudioProgressStateSchema>;

const AudioEphemeralStateSchema = z.object({
  buffered: z.number(),
  isWaiting: z.boolean(),
  isErrored: z.boolean(),
});
export type AudioEphemeralState = z.infer<typeof AudioEphemeralStateSchema>;

const VolumeStateSchema = z.object({
  volume: z.number().min(0).max(1),
});
export type VolumeState = z.infer<typeof VolumeStateSchema>;

export const SerializablePlaybackStateSchema = NowPlayingStateSchema.and(AudioProgressStateSchema).and(VolumeStateSchema);
export type SerializablePlaybackState = z.infer<typeof SerializablePlaybackStateSchema>;

export const PlaybackStateSchema = SerializablePlaybackStateSchema.and(AudioEphemeralStateSchema);
export type PlaybackState = z.infer<typeof PlaybackStateSchema>;

export interface PlayControlActions {
  play: () => void
  pause: () => void
  stop: () => void
  togglePlayPause: () => void
  seek: (seekTo: number) => void
  next: () => void
  prev: () => void
  toggleRepeat: () => void
  shuffleQueue: () => void
}

export interface QueueActions {
  jump: (index: number) => void
  clearUnplayed: () => void
  moveInQueue: (from: number, to: number) => void
  replaceQueue: (newQueue: SongId[], resetIndex?: number) => void
  replaceCurrentSong: (songId: SongId) => void
  append: (songId: SongId) => void
  appendMany: (songIds: SongId[]) => void
  remove: (index: number) => void
  // Move the song given by index to the front of the queue
  // (i.e. play this next when the current song ends)
  promote: (index: number) => void
  // Same as promote, but appends the song to the queue first
  playNext: (songId: SongId) => void
}

export interface VolumeActions {
  setVolume: (volume: number) => void
}

export interface InternalActions {
  detachElapsed: () => void
  reportDuration: (duration: number) => void
  reportElapsed: (elapsed: number) => void
  reportBuffered: (buffered: number) => void
  reportSeekFullfilled: () => void
  reportIsWaiting: (isWaiting: boolean) => void
  reportIsErrored: (isErrored: boolean) => void
  setNewState: (newState: SerializablePlaybackState) => void
  getSerializableState: () => SerializablePlaybackState
}

export type PlaybackActions = PlayControlActions & QueueActions & VolumeActions;

export type PlaybackStore = PlaybackState & PlaybackActions & InternalActions;
