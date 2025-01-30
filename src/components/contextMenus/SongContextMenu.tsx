import type { PlaylistOutput } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { Check, CornerDownRight, DiscAlbum, ExternalLink, ListPlus, Loader, Play, Plus, Share, Trash, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useContext, useDeferredValue, useMemo, useState } from 'react';
import { PlaylistContext, QueueIndexContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from '~pipra/components/ui/context-menu';
import { Input } from '~pipra/components/ui/input';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { useInfiniteScroll } from '~pipra/hooks/useInfiniteScroll';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

function PlaylistSubmenuItem({
  songId,
  playlist,
}: { songId: SongId, playlist: PlaylistOutput }) {
  const [isInPlaylist, { refetch }] = trpc.musicRegistry.isSongInPlaylist.useSuspenseQuery({ playlistId: playlist.id, songId });

  const utils = trpc.useUtils();

  const globalRefetch = useCallback(async () => {
    void utils.musicRegistry.getInfinitePlaylists.invalidate();
    void utils.musicRegistry.queryInfiniteSongs.invalidate();
    void utils.musicRegistry.getPlaylist.invalidate();
    return await refetch();
  }, [utils, refetch]);

  const { mutateAsync: addAsync, isPending: isAdding } = trpc.musicRegistry.addSongsToPlaylist.useMutation({
    onSettled: async () => await globalRefetch(),
  });
  const { mutateAsync: removeAsync, isPending: isRemoving } = trpc.musicRegistry.removeSongsFromPlaylist.useMutation({
    onSettled: async () => await globalRefetch(),
  });

  const isMutating = isAdding || isRemoving;

  const IconComponent = useMemo(() => {
    if (isMutating)
      return Loader;
    if (isInPlaylist)
      return Check;
    return ({ className }: { className?: string }) => <div className={cn('h-4 w-4', className)} />;
  }, [isInPlaylist, isMutating]);

  return (
    <ContextMenuItem
      key={playlist.id}
      onClick={
        (e) => {
          e.stopPropagation();
          e.preventDefault();
          isInPlaylist
            ? removeAsync({ playlistId: playlist.id, songs: [songId] })
            : addAsync({ playlistId: playlist.id, songs: [songId] });
        }
      }
      disabled={isMutating}
    >
      <IconComponent size={16} className="mr-2" />
      {playlist.name}
    </ContextMenuItem>
  );
}

function AddToPlaylistMenu({ song }: { song: SongOutput }) {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const isSearchStale = search !== deferredSearch;

  const [playlistResult, { fetchNextPage, hasNextPage }]
    = trpc.musicRegistry.getInfinitePlaylists.useSuspenseInfiniteQuery({ queryString: deferredSearch }, {
      getNextPageParam: lastPage => lastPage.nextCursor,
    });
  const playlists = playlistResult.pages.flatMap(page => page.items);
  const skeletonRef = useInfiniteScroll(fetchNextPage);

  return (
    <ContextMenuSub>
      <ContextMenuSubTrigger>
        <ListPlus size={16} className="mr-2" />
        Add to Playlist
      </ContextMenuSubTrigger>
      <ContextMenuSubContent className="w-64">
        <Input
          placeholder="Search playlists..."
          className="bg-muted rounded-sm mb-1"
          value={search}
          onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.stopPropagation()}
        />
        <ContextMenuItem>
          <Plus size={16} className="mr-2" />
          Create new playlist
        </ContextMenuItem>
        {playlists.length > 0 && (
          <>
            <ContextMenuSeparator />
            <ScrollArea className={cn('h-24', isSearchStale && 'transition-[opacity] opacity-50 delay-300')}>
              {playlists.map(playlist => (
                <PlaylistSubmenuItem key={playlist.id} songId={song.id} playlist={playlist} />
              ))}
              {hasNextPage && (
                <ContextMenuItem disabled ref={skeletonRef}>
                  <Skeleton className="h-4 w-full" />
                </ContextMenuItem>
              )}
            </ScrollArea>
          </>
        )}
      </ContextMenuSubContent>
    </ContextMenuSub>
  );
}

export function SongContextMenu({ song }: { song: SongOutput }) {
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  const appendToQueue = usePipraPlaybackState(state => state.append);
  const remove = usePipraPlaybackState(state => state.remove);
  const promote = usePipraPlaybackState(state => state.promote);
  const playNext = usePipraPlaybackState(state => state.playNext);

  const utils = trpc.useUtils();
  const { mutateAsync: removeFromPlaylist } = trpc.musicRegistry.removeSongsFromPlaylist.useMutation({
    onSettled: async () => {
      await utils.musicRegistry.getInfinitePlaylists.invalidate();
      await utils.musicRegistry.isSongInPlaylist.invalidate();
      await utils.musicRegistry.queryInfiniteSongs.invalidate();
      await utils.musicRegistry.getPlaylist.invalidate();
    },
  });

  const queueIndex = useContext(QueueIndexContext);
  const inPlaylistId = useContext(PlaylistContext);

  return (
    <ContextMenuContent className="w-64">
      <ContextMenuItem onClick={() => replaceCurrentSong(song.id)}>
        <Play size={16} className="mr-2" />
        Play
      </ContextMenuItem>
      {isNil(queueIndex)
        ? (
            <ContextMenuItem onClick={() => appendToQueue(song.id)}>
              <Plus size={16} fill="white" className="mr-2" />
              Add to Queue
            </ContextMenuItem>
          )
        : (
            <ContextMenuItem onClick={() => remove(queueIndex)}>
              <Trash size={16} className="mr-2" />
              Remove from Queue
            </ContextMenuItem>
          )}
      <ContextMenuItem onClick={() => isNil(queueIndex) ? playNext(song.id) : promote(queueIndex)}>
        <CornerDownRight size={16} className="mr-2" />
        Play this next
      </ContextMenuItem>
      <ContextMenuSeparator />
      {inPlaylistId && (
        <ContextMenuItem onClick={() => removeFromPlaylist({
          playlistId: inPlaylistId,
          songs: [song.id],
        })}
        >
          <Trash size={16} className="mr-2" />
          Remove from Playlist
        </ContextMenuItem>
      )}
      <AddToPlaylistMenu song={song} />
      <ContextMenuSeparator />
      <Link href={`/artist/${song.artists[0].id}`}>
        <ContextMenuItem>
          <UserRound size={16} className="mr-2" />
          Go to Artist
        </ContextMenuItem>
      </Link>
      {song.album
        ? (
            <Link href={`/album/${song.album.id}`}>
              <ContextMenuItem>
                <DiscAlbum size={16} className="mr-2" />
                Go to Album
              </ContextMenuItem>
            </Link>
          )
        : (
            <ContextMenuItem disabled>
              <DiscAlbum size={16} className="mr-2" />
              Go to Album
            </ContextMenuItem>
          )}
      <ContextMenuSeparator />
      {song.sourceUrl && (
        <ContextMenuItem onClick={() => window.open(song.sourceUrl!, '_blank')}>
          <ExternalLink size={16} className="mr-2" />
          Go to Source...
        </ContextMenuItem>
      )}
      {/* TODO: Implement share */}
      <ContextMenuItem>
        <Share size={16} className="mr-2" />
        Share
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
