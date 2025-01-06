import { keepPreviousData, skipToken } from '@tanstack/react-query';
import { useShallow } from 'zustand/react/shallow';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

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
    setRepeat,
    toggleRepeat,
    remove,
    shuffleQueue,
  } = usePipraPlaybackState(
    useShallow(state => ({
      play: state.play,
      pause: state.pause,
      stop: state.stop,
      togglePlayPause: state.togglePlayPause,
      seek: state.seek,
      append: state.append,
      replaceCurrentSong: state.replaceCurrentSong,
      next: state.next,
      prev: state.prev,
      setRepeat: state.setRepeat,
      toggleRepeat: state.toggleRepeat,
      remove: state.remove,
      shuffleQueue: state.shuffleQueue,
    })),
  );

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
    setRepeat,
    toggleRepeat,
    remove,
    shuffleQueue,
  };
}

// TODO: Figure out why volume changes cause the whole app to re-render.
// TODO: Known-upstream-bug: When song changes, the volume is reset to 1 in the audio player.
export function usePipraPlayerVolumeControls() {
  const volume = usePipraPlaybackState(state => state.volume);
  const setVolume = usePipraPlaybackState(state => state.setVolume);

  return {
    volume,
    setVolume,
  };
}

export function usePipraPlayerNowPlaying() {
  const nowPlayingSongId = usePipraPlaybackState((state) => {
    return state.queue[state.queueIndex];
  });
  const { queue, queueIndex, playState, repeat, volume } = usePipraPlaybackState(useShallow(state => ({
    queue: state.queue,
    queueIndex: state.queueIndex,
    playState: state.playState,
    repeat: state.repeat,
    volume: state.volume,
  })));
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
  const { elapsed, duration, playState } = usePipraPlaybackState(useShallow(state => ({
    elapsed: state.elapsed,
    duration: state.duration,
    playState: state.playState,
  })));

  return playState === 'stopped'
    ? null
    : {
        elapsed,
        duration,
      };
}
