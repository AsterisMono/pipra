import type { PlaylistOutput } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import { isNil } from 'lodash-es';
import Link from 'next/link';
import { MusicItem, MusicItemSkeletion } from '~pipra/components/musicItem';
import { apiSongCoverImage } from '~pipra/constants';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function PlaylistItem({ playlist }: { playlist: PlaylistOutput }) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  return (
    <Link href={`/playlist/${playlist.id}`} key={playlist.id}>
      <MusicItem
        className="p-2 hover:bg-muted rounded-sm cursor-pointer group/container"
        title={playlist.name}
        subTitle={`Playlist • ${playlist.ownerName} • ${playlist.songCount} items`}
        avatarSrc={apiSongCoverImage(playlist.coverSongId)}
        onAvatarClicked={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const result = await utils.client.musicRegistry.querySongs.query({
            query: { type: 'playlist', playlistId: playlist.id },
            limit: 1000,
          });
          replaceQueue(result.items.map(it => it.id));
        }}
      />
    </Link>
  );
}

export function AllSongsPlaylistItem() {
  const utils = trpc.useUtils();
  const totalSongsCount = trpc.musicRegistry.querySongs.useQuery({ query: { type: 'all' }, limit: 0 }).data?.totalCount;
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  return !isNil(totalSongsCount)
    ? (
        <Link href="/playlist">
          <MusicItem
            className="p-2 hover:bg-muted rounded-sm cursor-pointer group/container"
            title="All Songs"
            subTitle={`Playlist • ${totalSongsCount} items`}
            onAvatarClicked={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              const result = await utils.client.musicRegistry.querySongs.query({
                query: { type: 'all' },
                limit: 1000,
              });
              replaceQueue(result.items.map(it => it.id));
            }}
          />
        </Link>
      )
    : <MusicItemSkeletion className="p-2 hover:bg-muted rounded-sm" />
  ;
}
