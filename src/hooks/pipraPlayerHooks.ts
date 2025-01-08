import { keepPreviousData, skipToken } from '@tanstack/react-query';
import { usePlaybackState } from '~pipra/hooks/usePlaybackState';
import { trpc } from '~pipra/lib/trpc';
import { nowPlayingSelector } from '~pipra/lib/zustandStores/playbackState/selectors';

export function useNowPlayingSong() {
  const song = usePlaybackState(nowPlayingSelector);
  const { data: nowPlaying } = trpc.musicRegistry.getSong.useQuery(
    song ? { id: song?.songId } : skipToken,
    {
      placeholderData: keepPreviousData,
    },
  );
  return song ? nowPlaying : null;
}
