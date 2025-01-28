import type { PlaylistOutput } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import { isNil } from 'lodash-es';
import { Library, Plus, Search } from 'lucide-react';
import Link from 'next/link';
import { ItemDisplay, ItemDisplaySkeleton } from '~pipra/components/ItemDisplay';
import { BadgeButton } from '~pipra/components/ui/badge';
import { Button } from '~pipra/components/ui/button';
import { apiSongCoverImage } from '~pipra/constants';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

function AllSongsPlaylist() {
  const utils = trpc.useUtils();
  const totalSongsCount = trpc.musicRegistry.querySongs.useQuery({ query: { type: 'all' }, limit: 0 }).data?.totalCount;
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  return !isNil(totalSongsCount)
    ? (
        <Link href="/playlist">
          <ItemDisplay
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
    : <ItemDisplaySkeleton className="p-2 hover:bg-muted rounded-sm" />
  ;
}

function PlaylistItem({ playlist }: { playlist: PlaylistOutput }) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  return (
    <Link href={`/playlist/${playlist.id}`} key={playlist.id}>
      <ItemDisplay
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

export function LibraryPanel({
  className,
}: {
  className?: string
}) {
  const category = usePipraGlobalState(state => state.leftPanelCategory);
  const setCategory = usePipraGlobalState(state => state.setLeftPanelCategory);

  const { data: playlists } = trpc.musicRegistry.getManyPlaylists.useInfiniteQuery({}, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  return (
    <div className={cn('px-2 py-2 flex flex-col', className)}>
      <div className="h-12 flex flex-row gap-3 px-4 text-muted-foreground font-semibold items-center">
        <Library size={24} />
        <span>Your Library</span>
        <Button variant="ghost" className="ml-auto [&_svg]:size-5" size="icon">
          <Plus className="stroke-[1.8]" />
        </Button>
      </div>

      <div className="px-4 mt-2 flex flex-row gap-2">
        <BadgeButton selected={category === 'playlists'} onClick={() => setCategory('playlists')}>Playlists</BadgeButton>
        <BadgeButton selected={category === 'artists'} onClick={() => setCategory('artists')}>Artists</BadgeButton>
        <BadgeButton selected={category === 'albums'} onClick={() => setCategory('albums')}>Albums</BadgeButton>
      </div>

      <div className="px-4 flex flex-row text-muted-foreground items-center gap-3 h-12 mt-2">
        <Search size={18} className="stroke-[1.6] ml-1" />
      </div>
      <div className="px-2 flex flex-col">
        {category === 'playlists' && <AllSongsPlaylist />}
        {category === 'playlists' && playlists?.pages
          .flatMap(page => page.items)
          .map(playlist => <PlaylistItem key={playlist.id} playlist={playlist} />)}
      </div>
    </div>
  );
}
