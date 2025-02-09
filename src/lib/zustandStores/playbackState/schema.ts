import { z } from 'zod';
import { type ClientId, isUuid, type SongId, type Uuid } from '~pipra/types/branded';

export const PipraClientSignatureSchema = z.object({
  clientId: z.custom<ClientId>(isUuid),
  clientName: z.string(),
});
export type PipraClientSignature = z.infer<typeof PipraClientSignatureSchema>;

export const QueueObjectSchema = z.object({
  songId: z.custom<SongId>(isUuid),
  renderKey: z.custom<Uuid>(isUuid),
});
export type QueueObject = z.infer<typeof QueueObjectSchema>;

export const NowPlayingStateSchema = z.object({
  leadingClient: PipraClientSignatureSchema.nullable().default(null),
  playState: z.enum(['playing', 'paused', 'stopped']).default('stopped'),
  queue: z.array(QueueObjectSchema).default([]),
  queueIndex: z.number().default(0),
  repeat: z.enum(['none', 'all', 'one']).default('none'),
  volume: z.number().min(0).max(1).default(0.5),
});
export type NowPlayingState = z.infer<typeof NowPlayingStateSchema>;

export const AudioProgressStateSchema = z.object({
  elapsed: z.number().default(0),
});
export type AudioProgressState = z.infer<typeof AudioProgressStateSchema>;

export const AudioEphemeralStateSchema = z.object({
  buffered: z.number().default(0),
  isWaiting: z.boolean().default(false),
  isErrored: z.boolean().default(false),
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
  setVolume: (volume: number) => void
  seek: (seekTo: number) => void
  next: () => void
  prev: () => void
  toggleRepeat: () => void
  shuffleQueue: () => void
  setLeadingClient: (client: PipraClientSignature) => void
}

export interface QueueActions {
  jump: (index: number) => void
  clearUnplayed: () => void
  moveInQueue: (from: number, to: number) => void
  moveManyInQueue: (from: number[], to: number) => void
  replaceQueue: (newQueue: SongId[], resetIndex?: number) => void
  replaceCurrentSong: (songId: SongId) => void
  insertManyIntoQueue: (songIds: SongId[], index: number) => void
  append: (songId: SongId) => void
  appendMany: (songIds: SongId[]) => void
  remove: (index: number) => void
  removeMany: (indexes: number[]) => void
  // Move the song given by index to the front of the queue
  // (i.e. play this next when the current song ends)
  promote: (index: number) => void
  // Same as promote, but appends the song to the queue first
  playNext: (songIds: SongId[]) => void
}

export interface InternalActions {
  reportElapsed: (elapsed: number) => void
  reportBuffered: (buffered: number) => void
  reportIsWaiting: (isWaiting: boolean) => void
  reportIsErrored: (isErrored: boolean) => void
  getSerializableState: () => SerializablePlaybackState
  resetEphemeralState: () => void
}

export type PlaybackActions = PlayControlActions & QueueActions;

export type PlaybackStore = PlaybackState & PlaybackActions & InternalActions;
