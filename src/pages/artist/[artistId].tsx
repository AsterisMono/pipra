import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import type { ArtistId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { useRouter } from 'next/router';
import { SongListFooter } from '~pipra/components/mainPanel/songList/footer';
import { SongListHeader, type SongListHeaderProps } from '~pipra/components/mainPanel/songList/header';
import { SongListTable } from '~pipra/components/mainPanel/songList/table';
import { apiArtistAvatarImage } from '~pipra/constants';
import { trpc } from '~pipra/lib/trpc';

export default function ArtistPage() {
  const artistId = useRouter().query.artistId as ArtistId;
  const query: QueryInfiniteSongsArg = { type: 'artist', artistId };
  const [data, { hasNextPage, fetchNextPage }] = trpc.musicRegistry.queryInfiniteSongs.useSuspenseInfiniteQuery({
    query,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const [artist] = trpc.musicRegistry.getArtist.useSuspenseQuery({ id: artistId });

  if (isNil(artist)) {
    throw new Error('Artist does not exist');
  }

  const headerFooterProps: SongListHeaderProps = {
    query,
    typeString: 'Artist',
    title: artist.name,
    coverImageSrc: apiArtistAvatarImage(artist.id),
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
