import type { DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { PlaylistOutput } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import { useDroppable } from '@dnd-kit/core';
import Link from 'next/link';
import { MusicItem } from '~pipra/components/musicItem';
import { useIsDroppable } from '~pipra/hooks/useIsDroppable';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function PlaylistItem({ playlist }: { playlist: PlaylistOutput }) {
  const utils = trpc.useUtils();
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);

  const { isOver, setNodeRef } = useDroppable({
    id: `playlist-${playlist.id}`,
    data: {
      type: 'playlist',
      accepts: ['song'],
      playlistId: playlist.id,
    } satisfies DroppableData,
  });

  return (
    <Link href={`/playlist/${playlist.id}`}>
      <MusicItem
        ref={setNodeRef}
        className={cn('p-2 hover:bg-muted rounded-sm cursor-pointer group/container', isOver ? 'bg-muted' : '')}
        title={playlist.name}
        subTitle={`Playlist • ${playlist.ownerName} • ${playlist.songCount} items`}
        avatarSrc={playlist.coverImageSrc}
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

  const { isDragging } = useIsDroppable({ type: 'disableDrop' });

  return (
    <Link href="/songs">
      <MusicItem
        className={cn('p-2 hover:bg-muted rounded-sm cursor-pointer group/container', isDragging ? 'opacity-50' : '')}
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
