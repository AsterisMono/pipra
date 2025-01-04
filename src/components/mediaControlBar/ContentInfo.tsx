import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar'
import { usePipraPlayerNowPlaying } from '~pipra/hooks/usePipraPlayer'

export function ContentInfo() {
  const { nowPlaying } = usePipraPlayerNowPlaying()

  return nowPlaying
    ? (
        <div className="flex flex-row items-center gap-4">
          <Avatar className="w-14 h-14">
            <AvatarImage src="https://github.com/shadcn.png" />
            <AvatarFallback>CN</AvatarFallback>
          </Avatar>
          <div className="flex flex-col">
            <div className="text-sm font-medium">{nowPlaying?.title}</div>
            <div className="text-xs text-muted-foreground">{nowPlaying?.artists.map(artist => artist.name).join(', ')}</div>
          </div>
        </div>
      )
    : null
}
