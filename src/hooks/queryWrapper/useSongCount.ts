import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { trpc } from '~pipra/lib/trpc';

export function useSongCount(query: QueryInfiniteSongsArg) {
  const [data] = trpc.musicRegistry.queryInfiniteSongs.useSuspenseQuery(
    { query, limit: 0 },
  );
  return data.totalCount;
}
