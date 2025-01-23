import { keepPreviousData, skipToken } from '@tanstack/react-query';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { nowPlayingSelector } from '~pipra/lib/zustandStores/playbackState/selectors';

export function useNowPlayingSong() {
  const song = usePipraPlaybackState(nowPlayingSelector);
  const { data: nowPlaying } = trpc.musicRegistry.getSong.useQuery(
    song ? { id: song?.songId } : skipToken,
    {
      placeholderData: keepPreviousData,
    },
  );
  /**
   * nowPlaying is set to keep previous data
   * so when the player stopped (has no song playing), this nowPlaying still holds data
   * we need to check it here
   */
  return song ? nowPlaying ?? null : null;
}
