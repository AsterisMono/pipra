import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import type { AlbumId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { useRouter } from 'next/router';
import { SongListFooter } from '~pipra/components/mainPanel/songList/footer';
import { SongListHeader, type SongListHeaderProps } from '~pipra/components/mainPanel/songList/header';
import { SongListTable } from '~pipra/components/mainPanel/songList/table';
import { trpc } from '~pipra/lib/trpc';

export default function AlbumPage() {
  const albumId = useRouter().query.albumId as AlbumId;
  const query: QueryInfiniteSongsArg = { type: 'album', albumId };
  const [data, { hasNextPage, fetchNextPage }] = trpc.musicRegistry.queryInfiniteSongs.useSuspenseInfiniteQuery({
    query,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const [album] = trpc.musicRegistry.getAlbum.useSuspenseQuery({ id: albumId });

  if (isNil(album)) {
    throw new Error('Album does not exist');
  }

  const headerFooterProps: SongListHeaderProps = {
    query,
    typeString: 'Album',
    title: album.title,
    coverImageSrc: album.coverImageSrc,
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
