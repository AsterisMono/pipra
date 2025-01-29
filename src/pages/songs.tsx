import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { SongListFooter } from '~pipra/components/mainPanel/songList/footer';
import { SongListHeader, type SongListHeaderProps } from '~pipra/components/mainPanel/songList/header';
import { SongListTable } from '~pipra/components/mainPanel/songList/table';
import { apiSongCoverImage } from '~pipra/constants';
import { trpc } from '~pipra/lib/trpc';

const query: QueryInfiniteSongsArg = { type: 'all' };

export default function AllSongsPage() {
  const [data, { hasNextPage, fetchNextPage }] = trpc.musicRegistry.queryInfiniteSongs.useSuspenseInfiniteQuery({
    query,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const headerFooterProps: SongListHeaderProps = {
    query,
    typeString: undefined,
    title: 'All Songs',
    coverImageSrc: apiSongCoverImage(data.pages[0].items[0].id),
    totalCount: data.pages[0].totalCount,
    totalLength: data.pages[0].totalLength,
  };

  return (
    <div className="px-6">
      <SongListHeader {...headerFooterProps} />
      <SongListTable
        songs={data.pages.flatMap(it => it.items)}
        hasNextPage={hasNextPage}
        fetchNextPage={fetchNextPage}
      />
      {!hasNextPage && <SongListFooter {...headerFooterProps} />}
    </div>
  );
}
