import type { SongOutput } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar';
import { apiSongCoverImage } from '~pipra/constants';

export function ContentInfo({ nowPlaying }: { nowPlaying: SongOutput | null }) {
  return nowPlaying
    ? (
        <div className="flex flex-row items-center gap-4">
          <Avatar className="w-14 h-14">
            <AvatarImage src={apiSongCoverImage(nowPlaying.id)} />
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
