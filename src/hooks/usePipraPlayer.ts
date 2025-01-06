import type { PipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { keepPreviousData, skipToken } from '@tanstack/react-query';
import { createContext, useContext } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export const PlaybackStateContext = createContext<PipraPlaybackState>(
  usePipraPlaybackState.getInitialState(),
);

export function usePipraPlayerPlaybackControls() {
  const {
    play,
    pause,
    stop,
    togglePlayPause,
    seek,
    append,
    replaceCurrentSong,
    next,
    prev,
    toggleRepeat,
    remove,
    shuffleQueue,
  } = useContext(PlaybackStateContext);

  return {
    replaceCurrentSong,
    addToQueue: append,
    play,
    pause,
    stop,
    togglePlayPause,
    seek,
    next,
    prev,
    toggleRepeat,
    remove,
    shuffleQueue,
  };
}

export function usePipraPlayerVolumeControls() {
  const { volume, setVolume } = useContext(PlaybackStateContext);

  return {
    volume,
    setVolume,
  };
}

export function usePipraPlayerNowPlaying() {
  const { queue, queueIndex, playState, repeat, volume } = useContext(PlaybackStateContext);
  const nowPlayingSongId = queue[queueIndex];
  const { data: nowPlaying } = trpc.musicRegistry.getSong.useQuery(
    playState === 'stopped' ? skipToken : { id: nowPlayingSongId },
    {
      placeholderData: keepPreviousData,
    },
  );

  return {
    nowPlaying: playState === 'stopped' ? null : nowPlaying,
    queue,
    queueIndex,
    playState,
    repeat,
    volume,
  };
}

export function usePipraPlayerTimeControls() {
  const { elapsed, duration, playState } = useContext(PlaybackStateContext);

  return playState === 'stopped'
    ? null
    : {
        elapsed,
        duration,
      };
}
