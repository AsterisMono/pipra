import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import type { PlaylistId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { useRouter } from 'next/router';
import { CurrentPlaylistContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { SongListFooter } from '~pipra/components/mainPanel/songList/footer';
import { SongListHeader, type SongListHeaderProps } from '~pipra/components/mainPanel/songList/header';
import { SongListTable } from '~pipra/components/mainPanel/songList/table';
import { trpc } from '~pipra/lib/trpc';

export default function PlaylistPage() {
  const playlistId = useRouter().query.playlistId as PlaylistId;
  const query: QueryInfiniteSongsArg = { type: 'playlist', playlistId };
  const [data, { hasNextPage, fetchNextPage }] = trpc.musicRegistry.queryInfiniteSongs.useSuspenseInfiniteQuery({
    query,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const [playlist] = trpc.musicRegistry.getPlaylist.useSuspenseQuery({ id: playlistId });

  if (isNil(playlist)) {
    throw new Error('Playlist does not exist');
  }

  const headerFooterProps: SongListHeaderProps = {
    query,
    typeString: 'Playlist',
    title: playlist.name,
    coverImageSrc: playlist.coverImageSrc,
    totalCount: data.pages[0].totalCount,
    totalLength: data.pages[0].totalLength,
  };

  return (
    <div className="px-6">
      <CurrentPlaylistContext value={playlistId}>
        <SongListHeader {...headerFooterProps} />
        <SongListTable
          songs={data.pages.flatMap(it => it.items)}
          hasNextPage={hasNextPage}
          fetchNextPage={fetchNextPage}
        />
        {!hasNextPage && <SongListFooter {...headerFooterProps} />}
      </CurrentPlaylistContext>
    </div>
  );
}
