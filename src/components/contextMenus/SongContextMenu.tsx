import type { PlaylistOutput } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import type { SongId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { Check, CornerDownRight, DiscAlbum, ExternalLink, ListPlus, Loader, Play, Plus, Share, Trash, UserRound } from 'lucide-react';
import Link from 'next/link';
import { useCallback, useContext, useDeferredValue, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { PlaylistContext, QueueIndexContext, SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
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

function PlaylistSubmenu_SingleSongItem({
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
      {/* Equals to 'inset'. */}
      <IconComponent size={16} className="mr-2" />
      {playlist.name}
    </ContextMenuItem>
  );
}

function PlaylistSubmenu_MultipleSongItem({
  songIds,
  playlist,
}: { songIds: SongId[], playlist: PlaylistOutput }) {
  const utils = trpc.useUtils();

  const globalRefetch = useCallback(async () => {
    void utils.musicRegistry.getInfinitePlaylists.invalidate();
    void utils.musicRegistry.queryInfiniteSongs.invalidate();
    void utils.musicRegistry.getPlaylist.invalidate();
  }, [utils]);

  const { mutateAsync: addAsync, isPending: isMutating } = trpc.musicRegistry.addSongsToPlaylist.useMutation({
    onSettled: async () => await globalRefetch(),
  });
  return (
    <ContextMenuItem
      key={playlist.id}
      onClick={async () => {
        const result = await addAsync({ playlistId: playlist.id, songs: songIds });
        toast.success(
          `Added ${result.added.length} items`,
          {
            description: result.alreadyInPlaylist.length > 0
              ? `${result.alreadyInPlaylist.length} items already in playlist`
              : undefined,
          },
        );
      }}
      disabled={isMutating}
      inset
    >
      {playlist.name}
    </ContextMenuItem>
  );
}

function AddToPlaylistMenu() {
  const songs = useContext(SelectedSongContext);
  const songIds = songs.map(it => it.id);
  const isSingleSelection = songs.length === 1;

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
              {playlists.map(playlist => isSingleSelection
                ? <PlaylistSubmenu_SingleSongItem key={playlist.id} songId={songIds[0]} playlist={playlist} />
                : <PlaylistSubmenu_MultipleSongItem key={playlist.id} songIds={songIds} playlist={playlist} />,
              )}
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

function PlaySection() {
  const songs = useContext(SelectedSongContext);
  const songIds = songs.map(it => it.id);

  const queueIndex = useContext(QueueIndexContext);
  const isSingleSelection = songs.length === 1;

  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  const appendToQueue = usePipraPlaybackState(state => state.appendMany);
  const remove = usePipraPlaybackState(state => state.remove);
  const promote = usePipraPlaybackState(state => state.promote);
  const playNext = usePipraPlaybackState(state => state.playNext);

  return (
    <>
      {isSingleSelection && (
        <ContextMenuItem onClick={() => replaceCurrentSong(songIds[0])}>
          <Play size={16} className="mr-2" />
          Play
        </ContextMenuItem>
      )}
      {isNil(queueIndex)
        ? (
            <ContextMenuItem onClick={() => appendToQueue(songIds)}>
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
      <ContextMenuItem onClick={() => isNil(queueIndex) ? playNext(songIds) : promote(queueIndex)}>
        <CornerDownRight size={16} className="mr-2" />
        Play
        {isSingleSelection ? ' this ' : ' these '}
        next
      </ContextMenuItem>
    </>
  );
}

function PlaylistSection() {
  const songs = useContext(SelectedSongContext);
  const inPlaylistId = useContext(PlaylistContext);

  const utils = trpc.useUtils();
  const { mutateAsync: removeFromPlaylist } = trpc.musicRegistry.removeSongsFromPlaylist.useMutation({
    onSettled: async () => {
      await utils.musicRegistry.getInfinitePlaylists.invalidate();
      await utils.musicRegistry.isSongInPlaylist.invalidate();
      await utils.musicRegistry.queryInfiniteSongs.invalidate();
      await utils.musicRegistry.getPlaylist.invalidate();
    },
  });

  return (
    <>
      <ContextMenuSeparator />
      {inPlaylistId && (
        <ContextMenuItem onClick={() => removeFromPlaylist({
          playlistId: inPlaylistId,
          songs: songs.map(it => it.id),
        })}
        >
          <Trash size={16} className="mr-2" />
          Remove from Playlist
        </ContextMenuItem>
      )}
      <AddToPlaylistMenu />
    </>
  );
}

function SourceSection() {
  const songs = useContext(SelectedSongContext);
  const song = songs[0];

  return (
    <>
      <ContextMenuSeparator />
      <Link href={`/artist/${song.artists[0].id}`}>
        <ContextMenuItem>
          <UserRound size={16} className="mr-2" />
          Go to Artist
        </ContextMenuItem>
      </Link>
      {
        song.album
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
            )
      }
      {song.sourceUrl && (
        <ContextMenuItem onClick={() => window.open(song.sourceUrl!, '_blank')}>
          <ExternalLink size={16} className="mr-2" />
          Go to Source...
        </ContextMenuItem>
      )}
    </>
  );
}

function ShareSection() {
  const songs = useContext(SelectedSongContext);
  const isSingleSelection = songs.length === 1;

  return (
    <>
      <ContextMenuSeparator />
      {isSingleSelection && (
        <ContextMenuItem>
          <Share size={16} className="mr-2" />
          Share
        </ContextMenuItem>
      )}
    </>
  );
}

export function SongContextMenu() {
  const songs = useContext(SelectedSongContext);
  const songIds = songs.map(it => it.id);
  const isSingleSelection = songs.length === 1;

  return (
    <ContextMenuContent className="w-64">
      {!isSingleSelection && (
        <>
          <ContextMenuItem className="h-5" disabled>
            {songIds.length}
            {' '}
            items
          </ContextMenuItem>
          <ContextMenuSeparator />
        </>
      )}
      <PlaySection />
      <PlaylistSection />
      {isSingleSelection && <SourceSection />}
      {isSingleSelection && <ShareSection />}
    </ContextMenuContent>
  );
}
