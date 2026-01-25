import { isEmpty } from 'lodash-es';
import { Library, Plus, Search } from 'lucide-react';
import { Suspense, useDeferredValue, useRef, useState } from 'react';
import { LibraryPlusButtonMenu } from '~pipra/components/contextMenus/LibraryPlusButtonMenu';
import { MusicItemSkeleton } from '~pipra/components/musicItem';
import { AlbumItem } from '~pipra/components/musicItem/AlbumItem';
import { ArtistItem } from '~pipra/components/musicItem/ArtistItem';
import { AllSongsPlaylistItem, PlaylistItem } from '~pipra/components/musicItem/PlaylistItem';
import { BadgeButton } from '~pipra/components/ui/badge';
import { Button } from '~pipra/components/ui/button';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { useInfiniteScroll } from '~pipra/hooks/useInfiniteScroll';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

function LibraryItemsSkeleton() {
  return (
    <div className="flex flex-col">
      <MusicItemSkeleton className="p-2" />
    </div>
  );
}

function PlaylistLibraryItems({ search }: { search: string }) {
  const [data, { fetchNextPage, hasNextPage }] = trpc.musicRegistry.getInfinitePlaylists.useSuspenseInfiniteQuery(
    { queryString: search },
    {
      getNextPageParam: lastPage => lastPage.nextCursor,
    },
  );

  const skeletonRef = useInfiniteScroll(fetchNextPage);

  return (
    <>
      {isEmpty(search) && <AllSongsPlaylistItem />}
      {data.pages
        .flatMap(page => page.items)
        .map(playlist => <PlaylistItem key={playlist.id} playlist={playlist} />)}
      {hasNextPage && <MusicItemSkeleton className="p-2" ref={skeletonRef} />}
    </>
  );
}

function ArtistLibraryItems({ search }: { search: string }) {
  const [data, { fetchNextPage, hasNextPage }] = trpc.musicRegistry.getInfiniteArtists.useSuspenseInfiniteQuery(
    { queryString: search },
    {
      getNextPageParam: lastPage => lastPage.nextCursor,
    },
  );

  const skeletonRef = useInfiniteScroll(fetchNextPage);

  return (
    <>
      {data.pages
        .flatMap(page => page.items)
        .map(artist => <ArtistItem key={artist.id} artist={artist} />)}
      {hasNextPage && <MusicItemSkeleton className="p-2" ref={skeletonRef} />}
    </>
  );
}

function AlbumLibraryItems({ search }: { search: string }) {
  const [data, { fetchNextPage, hasNextPage }] = trpc.musicRegistry.getInfiniteAlbums.useSuspenseInfiniteQuery(
    { queryString: search },
    {
      getNextPageParam: lastPage => lastPage.nextCursor,
    },
  );

  const skeletonRef = useInfiniteScroll(fetchNextPage);

  return (
    <>
      {data.pages.flatMap(page => page.items).map(album => <AlbumItem key={album.id} album={album} />)}
      {hasNextPage && <MusicItemSkeleton className="p-2" ref={skeletonRef} />}
    </>
  );
}

export function LibraryPanel({
  className,
}: {
  className?: string
}) {
  const category = usePipraGlobalState(state => state.leftPanelCategory);
  const setCategory = usePipraGlobalState(state => state.setLeftPanelCategory);

  const inputRef = useRef<HTMLInputElement>(null);
  const [search, setSearch] = useState('');

  const deferredSearch = useDeferredValue(search);
  /**
   * FIXME: For whatever reason 'startTransition' doesn't work for me.
   */
  const deferredCategory = useDeferredValue(category);

  const isSearchStale = deferredSearch !== search;
  const isCategoryStale = deferredCategory !== category;

  const isStale = isSearchStale || isCategoryStale;

  return (
    <div className={cn('px-2 pt-2 flex flex-col min-h-0', className)}>
      <div className="h-12 flex flex-row gap-3 px-4 text-muted-foreground font-semibold items-center flex-shrink-0">
        <Library size={24} />
        <span>Your Library</span>
        <LibraryPlusButtonMenu>
          <Button variant="ghost" className="ml-auto [&_svg]:size-5" size="icon">
            <Plus className="stroke-[1.8]" />
          </Button>
        </LibraryPlusButtonMenu>
      </div>

      <div className="px-4 mt-2 flex flex-row gap-2 flex-shrink-0">
        <BadgeButton selected={category === 'playlists'} onClick={() => setCategory('playlists')}>Playlists</BadgeButton>
        <BadgeButton selected={category === 'artists'} onClick={() => setCategory('artists')}>Artists</BadgeButton>
        <BadgeButton selected={category === 'albums'} onClick={() => setCategory('albums')}>Albums</BadgeButton>
      </div>

      <div className="px-4 flex flex-row text-muted-foreground items-center gap-3 h-12 mt-2 flex-shrink-0">
        <Search size={18} className="stroke-[1.6] ml-1" onClick={() => inputRef.current?.focus()} />
        <input type="text" className="focus:outline-none text-sm w-full" placeholder="Search.." ref={inputRef} onChange={e => setSearch(e.target.value)} />
      </div>
      <ScrollArea className={cn('px-2 flex flex-col flex-1', (isStale) && 'transition-[opacity] opacity-50 delay-300')}>
        <Suspense fallback={<LibraryItemsSkeleton />}>
          {deferredCategory === 'playlists' && <PlaylistLibraryItems search={deferredSearch} />}
          {deferredCategory === 'artists' && <ArtistLibraryItems search={deferredSearch} />}
          {deferredCategory === 'albums' && <AlbumLibraryItems search={deferredSearch} />}
        </Suspense>
      </ScrollArea>
    </div>
  );
}
