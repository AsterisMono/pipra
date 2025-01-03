import { AudioSeeker } from '~pipra/components/mediaControlBar/AudioSeeker'
import { ContentInfo } from '~pipra/components/mediaControlBar/ContentInfo'
import { PlayControlButton } from '~pipra/components/mediaControlBar/PlayControlButton'
import { VolumeControlTray } from '~pipra/components/mediaControlBar/VolumeControlTray'

export function MediaControlBar() {
  return (
    <div className="h-full flex flex-row items-center justify-between mx-4">
      <div className="w-[30%]">
        <ContentInfo />
      </div>

      <div className="max-w-[720px] w-[40%] flex flex-col gap-2">
        <PlayControlButton />
        <AudioSeeker />
      </div>

      <div className="w-[30%]">
        <VolumeControlTray />
      </div>
    </div>
  )
}
