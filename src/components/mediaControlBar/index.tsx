import { AudioSeeker } from '~pipra/components/mediaControlBar/AudioSeeker'
import { PlayControlButton } from '~pipra/components/mediaControlBar/PlayControlButton'
import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar'

export function MediaControlBar() {
  return (
    <div className="h-full flex flex-row items-center justify-between mx-2">
      <div className="w-[30%] p-2">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
      </div>

      <div className="max-w-[720px] w-[40%] px-4 py-2 flex flex-col gap-1">
        <PlayControlButton />
        <AudioSeeker />
      </div>

      <div className="w-[30%] flex flex-row justify-end p-2">
        <div>
          Playback Controls
        </div>
      </div>
    </div>
  )
}
