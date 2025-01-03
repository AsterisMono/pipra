import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar'
import { usePipraPlayerNowPlaying } from '~pipra/hooks/usePipraPlayer'

export function ContentInfo() {
  const { nowPlayingSong } = usePipraPlayerNowPlaying()

  return nowPlayingSong
    ? (
        <div className="flex flex-row items-center gap-4">
          <Avatar className="w-14 h-14">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="text-sm font-medium">{nowPlayingSong.title}</div>
            <div className="text-xs text-muted-foreground">{nowPlayingSong.artists.map(artist => artist.name).join(', ')}</div>
          </div>
        </div>
      )
    : null
}
