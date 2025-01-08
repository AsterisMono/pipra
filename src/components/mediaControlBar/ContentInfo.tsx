import { Avatar, AvatarFallback, SongCoverImage } from '~pipra/components/ui/avatar';
import { useNowPlayingSong } from '~pipra/hooks/pipraPlayerHooks';

export function ContentInfo() {
  const nowPlaying = useNowPlayingSong();

  return nowPlaying
    ? (
        <div className="flex flex-row items-center gap-4">
          <Avatar className="w-14 h-14">
            <SongCoverImage songId={nowPlaying.id} />
            <AvatarFallback>{nowPlaying?.title.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="text-sm font-medium">{nowPlaying?.title}</div>
            <div className="text-xs text-muted-foreground">{nowPlaying?.artists.map(artist => artist.name).join(', ')}</div>
          </div>
        </div>
      )
    : null;
}
