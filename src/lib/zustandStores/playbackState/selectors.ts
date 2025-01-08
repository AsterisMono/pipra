import type { PlaybackStore } from '~pipra/lib/zustandStores/playbackState/schema';

export const nowPlayingSelector = (state: PlaybackStore) => state.playState !== 'stopped' ? state.queue[state.queueIndex] : null;

export const wholeStateSelector = (state: PlaybackStore) => state;
