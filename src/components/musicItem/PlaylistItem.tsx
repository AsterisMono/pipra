import type { PlaylistOutput } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import Link from 'next/link';
import { MusicItem } from '~pipra/components/musicItem';
import { apiSongCoverImage } from '~pipra/constants';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function PlaylistItem({ playlist }: { playlist: PlaylistOutput }) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  return (
    <Link href={`/playlist/${playlist.id}`}>
      <MusicItem
        className="p-2 hover:bg-muted rounded-sm cursor-pointer group/container"
        title={playlist.name}
        subTitle={`Playlist • ${playlist.ownerName} • ${playlist.songCount} items`}
        avatarSrc={apiSongCoverImage(playlist.coverSongId)}
        onAvatarClicked={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const result = await utils.client.musicRegistry.queryInfiniteSongs.query({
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
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const [{ totalCount }] = trpc.musicRegistry.queryInfiniteSongs.useSuspenseQuery(
    { query: { type: 'all' }, limit: 0 },
  );

  return (
    <Link href="/playlist">
      <MusicItem
        className="p-2 hover:bg-muted rounded-sm cursor-pointer group/container"
        title="All Songs"
        subTitle={`Playlist • ${totalCount} items`}
        avatarSrc={undefined}
        onAvatarClicked={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const result = await utils.client.musicRegistry.queryInfiniteSongs.query({
            query: { type: 'all' },
            limit: 1000,
          });
          replaceQueue(result.items.map(it => it.id));
        }}
      />
    </Link>
  );
}
