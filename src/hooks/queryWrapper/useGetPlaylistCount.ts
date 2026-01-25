import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';

export function useGetPlaylistCount() {
  const utils = trpc.useUtils();

  const getPlaylistCount = useCallback(async () => {
    const { totalCount } = await utils.musicRegistry.getInfinitePlaylists.fetch({ limit: 0 });
    return totalCount;
  }, [utils]);
  return getPlaylistCount;
}
