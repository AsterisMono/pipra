import type { PlaylistOutput } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import { skipToken } from '@tanstack/react-query';
import { isNil } from 'lodash-es';
import Link from 'next/link';
import { MusicItem, MusicItemSkeletion } from '~pipra/components/musicItem';
import { apiSongCoverImage } from '~pipra/constants';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function PlaylistItem({ playlist }: { playlist: PlaylistOutput | 'allSongs' }) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  const isAllSongs = playlist === 'allSongs';
  const totalSongsCount = trpc.musicRegistry.queryInfiniteSongs.useQuery(
    isAllSongs
      ? { query: { type: 'all' }, limit: 0 }
      : skipToken,
  ).data?.totalCount;

  return isAllSongs && isNil(totalSongsCount)
    ? <MusicItemSkeletion className="p-2 rounded-sm hover:bg-muted" />
    : (
        <Link href={isAllSongs ? `/playlist` : `/playlist/${playlist.id}`}>
          <MusicItem
            className="p-2 hover:bg-muted rounded-sm cursor-pointer group/container"
            title={isAllSongs ? 'All Songs' : playlist.name}
            subTitle={isAllSongs ? `Playlist • ${totalSongsCount} items` : `Playlist • ${playlist.ownerName} • ${playlist.songCount} items`}
            avatarSrc={isAllSongs ? undefined : apiSongCoverImage(playlist.coverSongId)}
            onAvatarClicked={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              const result = await utils.client.musicRegistry.queryInfiniteSongs.query({
                query: isAllSongs ? { type: 'all' } : { type: 'playlist', playlistId: playlist.id },
                limit: 1000,
              });
              replaceQueue(result.items.map(it => it.id));
            }}
          />
        </Link>
      );
}
