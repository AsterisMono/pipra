import { z } from 'zod';
import { type ClientId, customNullable, isUuid, type SongId, type Uuid } from '~pipra/types/branded';

const NowPlayingStateSchema = z.object({
  leadingClient: z.custom<ClientId>(customNullable(isUuid)).nullable(),
  playState: z.enum(['playing', 'paused', 'stopped']).default('stopped'),
  queue: z.array(z.object({
    songId: z.custom<SongId>(isUuid),
    renderKey: z.custom<Uuid>(isUuid),
  })).default([]),
  queueIndex: z.number().default(0),
  repeat: z.enum(['none', 'all', 'one']).default('none'),
  volume: z.number().min(0).max(1).default(0.5),
});
export type NowPlayingState = z.infer<typeof NowPlayingStateSchema>;

const AudioProgressStateSchema = z.object({
  elapsed: z.number().default(0),
  duration: z.number().default(0),
});
export type AudioProgressState = z.infer<typeof AudioProgressStateSchema>;

const AudioEphemeralStateSchema = z.object({
  seekTo: z.number().optional(),
  buffered: z.number(),
  isWaiting: z.boolean(),
  isErrored: z.boolean(),
});
export type AudioEphemeralState = z.infer<typeof AudioEphemeralStateSchema>;

export const SerializablePlaybackStateSchema = NowPlayingStateSchema.and(AudioProgressStateSchema);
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
  syncStateFromRemote: (newState: SerializablePlaybackState) => void
  getSerializableState: () => SerializablePlaybackState
}

export type PlaybackActions = PlayControlActions & QueueActions & VolumeActions;

export type PlaybackStore = PlaybackState & PlaybackActions & InternalActions;
