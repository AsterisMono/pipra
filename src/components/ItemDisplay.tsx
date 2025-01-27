import type { SongOutput } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { Play } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar';
import { apiSongCoverImage } from '~pipra/constants';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

function ItemDisplay({ className, ref, title, subTitle, avatarSrc, onAvatarClicked, onClicked, ...props }: {
  className?: string
  ref?: React.Ref<HTMLDivElement>
  title: string
  subTitle: string
  avatarSrc: string
  onAvatarClicked?: () => void
  onClicked?: () => void
}) {
  return (
    <div className={cn('flex flex-row items-center gap-4 rounded-md select-none min-w-0', className)} onClick={onClicked} ref={ref} {...props}>
      <Avatar className="h-12 w-12 flex-shrink-0 relative cursor-pointer" onClick={onAvatarClicked}>
        <AvatarImage src={avatarSrc} />
        <AvatarFallback>{title.charAt(0)}</AvatarFallback>
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/container:opacity-100 flex items-center justify-center">
          <Play className="w-6 h-6 text-white" />
        </div>
      </Avatar>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="text-base truncate">{title}</div>
        <div className="text-sm text-muted-foreground truncate">{subTitle}</div>
      </div>
    </div>
  );
}

export function SongItemDisplay({ song, className, ref, ...props }: { song: SongOutput, className?: string, ref?: React.Ref<HTMLDivElement> }) {
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);

  return (
    <ItemDisplay
      className={className}
      ref={ref}
      title={song.title}
      subTitle={song.artists.map(artist => artist.name).join(', ')}
      avatarSrc={apiSongCoverImage(song.id)}
      onAvatarClicked={() => replaceCurrentSong(song.id)}
      {...props}
    />
  );
}
