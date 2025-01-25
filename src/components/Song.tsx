import type { SongOutput } from '~pipra/server/routers/musicRegistry/musicRegistry.procedures';
import { Play } from 'lucide-react';
import { Avatar, AvatarFallback, SongCoverImage } from '~pipra/components/ui/avatar';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function Song({ song, className, ref, ...props }: { song: SongOutput, className?: string, ref?: React.Ref<HTMLDivElement> }) {
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);

  return (
    <div className={cn('flex flex-row items-center gap-4 rounded-md select-none min-w-0', className)}>
      <Avatar className="h-12 w-12 flex-shrink-0 relative cursor-pointer" onClick={() => replaceCurrentSong(song.id)}>
        <SongCoverImage songId={song.id} />
        <AvatarFallback>{song.title.charAt(0)}</AvatarFallback>
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/container:opacity-100 flex items-center justify-center">
          <Play className="w-6 h-6 text-white" />
        </div>
      </Avatar>
      <div className="flex-1 min-w-0 flex flex-col" ref={ref} {...props}>
        <div className="text-base truncate">{song.title}</div>
        <div className="text-sm text-muted-foreground truncate">{song.artists.map(artist => artist.name).join(', ')}</div>
      </div>
    </div>
  );
}
