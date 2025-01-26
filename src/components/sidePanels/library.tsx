import { Library, Plus, Search } from 'lucide-react';
import { BadgeButton } from '~pipra/components/ui/badge';
import { Button } from '~pipra/components/ui/button';
import { cn } from '~pipra/lib/utils';

export function LibraryPanel({
  className,
}: {
  className?: string
}) {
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
        <BadgeButton>Playlists</BadgeButton>
        <BadgeButton>Artists</BadgeButton>
        <BadgeButton>Albums</BadgeButton>
      </div>

      <div className="px-4 flex flex-row text-muted-foreground items-center gap-3 mt-4">
        <Search size={18} className="stroke-[1.6] ml-1" />
      </div>
    </div>
  );
}
