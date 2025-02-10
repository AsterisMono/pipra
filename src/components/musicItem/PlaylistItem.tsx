import type { DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { PlaylistOutput } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import { useDroppable } from '@dnd-kit/core';
import Link from 'next/link';
import { LibraryPlaylistContextMenu } from '~pipra/components/contextMenus/LibraryPlaylistContextMenu';
import { MusicItem } from '~pipra/components/musicItem';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { useFetchAllSongs } from '~pipra/hooks/queryWrapper/useFetchAllSongs';
import { useSongCount } from '~pipra/hooks/queryWrapper/useSongCount';
import { useIsDragging } from '~pipra/hooks/useIsDragging';
import { useIsLinkActive } from '~pipra/hooks/useIsLinkActive';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function PlaylistItem({ playlist }: { playlist: PlaylistOutput }) {
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const href = `/playlist/${playlist.id}`;
  const isActive = useIsLinkActive(href);

  const { isOver, setNodeRef } = useDroppable({
    id: `playlistDroppable-${playlist.id}`,
    data: {
      type: 'playlistItem',
      playlistId: playlist.id,
    } satisfies DroppableData,
  });

  const getAllSongs = useFetchAllSongs({ type: 'playlist', playlistId: playlist.id });

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <Link href={href}>
          <MusicItem
            ref={setNodeRef}
            className={cn('p-2 hover:bg-muted/40 rounded-sm cursor-pointer group/container active:bg-black', isOver && 'bg-muted', isActive && 'bg-muted/80 hover:bg-muted')}
            title={playlist.name}
            subTitle={`Playlist • ${playlist.ownerName} • ${playlist.songCount} items`}
            avatarSrc={playlist.coverImageSrc}
            onAvatarClicked={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              const result = await getAllSongs();
              replaceQueue(result.map(it => it.id));
            }}
          />
        </Link>
      </ContextMenuTrigger>
      <LibraryPlaylistContextMenu playlist={playlist} />
    </ContextMenu>
  );
}

export function AllSongsPlaylistItem() {
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const totalCount = useSongCount({ type: 'all' });
  const fetchAllSongs = useFetchAllSongs({ type: 'all' });

  const isDragging = useIsDragging();

  return (
    <Link href="/songs">
      <MusicItem
        className={cn('p-2 hover:bg-muted rounded-sm cursor-pointer group/container', isDragging && 'opacity-50')}
        title="All Songs"
        subTitle={`Playlist • ${totalCount} items`}
        avatarSrc={undefined}
        onAvatarClicked={async (e) => {
          e.preventDefault();
          e.stopPropagation();
          const result = await fetchAllSongs();
          replaceQueue(result.map(it => it.id));
        }}
      />
    </Link>
  );
}
