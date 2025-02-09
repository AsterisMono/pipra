import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';

export function useFetchAllSongs(query: QueryInfiniteSongsArg) {
  const utils = trpc.useUtils();
  const getAllSongs = useCallback(async () => {
    const result = await utils.client.musicRegistry.queryInfiniteSongs.query({
      query,
      // TODO: remove this limit
      limit: 10000,
    });
    return result.items;
  }, [query, utils.client.musicRegistry.queryInfiniteSongs]);

  return getAllSongs;
}
