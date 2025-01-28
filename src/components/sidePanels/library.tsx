import { Library, Plus, Search } from 'lucide-react';
import { AllSongsPlaylistItem, PlaylistItem } from '~pipra/components/musicItem/PlaylistItem';
import { BadgeButton } from '~pipra/components/ui/badge';
import { Button } from '~pipra/components/ui/button';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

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
        {category === 'playlists' && <AllSongsPlaylistItem />}
        {category === 'playlists' && playlists?.pages
          .flatMap(page => page.items)
          .map(playlist => <PlaylistItem key={playlist.id} playlist={playlist} />)}
      </div>
    </div>
  );
}
