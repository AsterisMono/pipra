import { AudioSeeker } from '~pipra/components/mediaControlBar/AudioSeeker'
import { ContentInfo } from '~pipra/components/mediaControlBar/ContentInfo'
import { PlayControlButton } from '~pipra/components/mediaControlBar/PlayControlButton'
import { VolumeControlTray } from '~pipra/components/mediaControlBar/VolumeControlTray'
import { PlaybackStateContext } from '~pipra/hooks/usePipraPlayer'
import { cn } from '~pipra/lib/utils'
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState'

export function MediaControlBar({
  className,
}: {
  className?: string
}) {
  const playbackState = usePipraPlaybackState()
  return (
    <PlaybackStateContext.Provider value={playbackState}>
      <div className={cn('h-full flex flex-row items-center justify-between mx-4', className)}>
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
    </PlaybackStateContext.Provider>
  )
}
