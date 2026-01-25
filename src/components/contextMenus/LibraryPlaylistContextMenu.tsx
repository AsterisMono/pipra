import type { PlaylistOutput } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import { Pencil, Play, Plus, Share, Trash } from 'lucide-react';
import { ContextMenuContent, ContextMenuItem, ContextMenuSeparator } from '~pipra/components/ui/context-menu';
import { useDeletePlaylist } from '~pipra/hooks/mutationWrapper/useDeletePlaylist';
import { useFetchAllSongs } from '~pipra/hooks/queryWrapper/useFetchAllSongs';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function LibraryPlaylistContextMenu({ playlist }: { playlist: PlaylistOutput }) {
  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const appendMany = usePipraPlaybackState(state => state.appendMany);
  const fetchAllSongs = useFetchAllSongs({ type: 'playlist', playlistId: playlist.id });
  const { deletePlaylist, isMutating } = useDeletePlaylist();

  return (
    <ContextMenuContent className="w-64">
      <ContextMenuItem onClick={async () => {
        const result = await fetchAllSongs();
        replaceQueue(result.map(it => it.id));
      }}
      >
        <Play />
        Play all
      </ContextMenuItem>
      <ContextMenuItem onClick={async () => {
        const result = await fetchAllSongs();
        appendMany(result.map(it => it.id));
      }}
      >
        <Plus fill="white" />
        Add to Queue
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem>
        <Pencil />
        Edit details
      </ContextMenuItem>
      <ContextMenuItem
        onClick={async () => {
          await deletePlaylist(playlist.id);
        }}
        disabled={isMutating}
      >
        <Trash />
        Delete
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem>
        <Share />
        Share
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
