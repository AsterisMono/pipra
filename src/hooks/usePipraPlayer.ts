import type { PlaybackActions, PlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { keepPreviousData, skipToken } from '@tanstack/react-query';
import { createContext, useContext } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { useLocalPlaybackStateStore } from '~pipra/lib/zustandStores/playbackState';

export const PlaybackStateContext = createContext<PlaybackState>(
  useLocalPlaybackStateStore.getInitialState(),
);

export const PlaybackActionsContext = createContext<PlaybackActions>(
  useLocalPlaybackStateStore.getInitialState(),
);

export function usePlayControls() {
  return useContext(PlaybackActionsContext);
}

export function usePlaybackState() {
  return useContext(PlaybackStateContext);
}

export function useNowPlayingSong() {
  const { queue, queueIndex, playState } = useContext(PlaybackStateContext);
  // FIXME: 0108
  const nowPlayingSongId = queue[queueIndex]?.songId;
  const isPlaying = playState !== 'stopped';
  const { data: nowPlaying } = trpc.musicRegistry.getSong.useQuery(
    isPlaying ? { id: nowPlayingSongId } : skipToken,
    {
      placeholderData: keepPreviousData,
    },
  );
  return isPlaying ? nowPlaying : null;
}
