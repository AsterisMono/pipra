import { keepPreviousData } from '@tanstack/react-query';
import { useDebounce } from '@uidotdev/usehooks';
import { isEmpty } from 'lodash-es';
import { Library, Plus, Search } from 'lucide-react';
import { useRef, useState } from 'react';
import { ArtistItem } from '~pipra/components/musicItem/ArtistItem';
import { PlaylistItem } from '~pipra/components/musicItem/PlaylistItem';
import { BadgeButton } from '~pipra/components/ui/badge';
import { Button } from '~pipra/components/ui/button';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

function PlaylistLibrary({ search, isSearchPending }: { search: string, isSearchPending: boolean }) {
  const { data, isFetching } = trpc.musicRegistry.getInfinitePlaylists.useInfiniteQuery(
    { queryString: search },
    {
      getNextPageParam: lastPage => lastPage.nextCursor,
      placeholderData: keepPreviousData,
    },
  );
  return (
    <ScrollArea className={cn('px-2 flex flex-col flex-1', (isSearchPending || isFetching) && 'transition-[opacity] opacity-50')}>
      {isEmpty(search) && <PlaylistItem playlist="allSongs" />}
      {data?.pages
        .flatMap(page => page.items)
        .map(playlist => <PlaylistItem key={playlist.id} playlist={playlist} />)}
    </ScrollArea>
  );
}

function ArtistLibrary({ search, isSearchPending }: { search: string, isSearchPending: boolean }) {
  const { data, isFetching } = trpc.musicRegistry.getInfiniteArtists.useInfiniteQuery(
    { queryString: search },
    {
      getNextPageParam: lastPage => lastPage.nextCursor,
      placeholderData: keepPreviousData,
    },
  );
  return (
    <ScrollArea className={cn('px-2 flex flex-col flex-1', (isSearchPending || isFetching) && 'transition-[opacity] opacity-50')}>
      {data?.pages
        .flatMap(page => page.items)
        .map(artist => <ArtistItem key={artist.id} artist={artist} />)}
    </ScrollArea>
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
  const debouncedSearch = useDebounce(search, 300);

  const isSearchPending = debouncedSearch !== search;

  return (
    <div className={cn('px-2 pt-2 flex flex-col min-h-0', className)}>
      <div className="h-12 flex flex-row gap-3 px-4 text-muted-foreground font-semibold items-center flex-shrink-0">
        <Library size={24} />
        <span>Your Library</span>
        <Button variant="ghost" className="ml-auto [&_svg]:size-5" size="icon">
          <Plus className="stroke-[1.8]" />
        </Button>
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
      {category === 'playlists' && <PlaylistLibrary search={debouncedSearch} isSearchPending={isSearchPending} />}
      {category === 'artists' && <ArtistLibrary search={debouncedSearch} isSearchPending={isSearchPending} />}
    </div>
  );
}
