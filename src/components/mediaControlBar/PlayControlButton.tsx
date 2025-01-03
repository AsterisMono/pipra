import { Pause, Play, Repeat, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import { Button } from '~pipra/components/ui/button'
import { usePipraPlayerNowPlaying, usePipraPlayerPlaybackControls } from '~pipra/hooks/usePipraPlayer'

export function PlayControlButton() {
  const { isPlaying } = usePipraPlayerNowPlaying()
  const { togglePlayPause } = usePipraPlayerPlaybackControls()

  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <Button variant="ghost" size="icon">
        <Shuffle size={18} />
      </Button>
      <Button variant="ghost" size="icon">
        <SkipBack size={18} fill="white" />
      </Button>
      <Button className="h-8 w-12" onClick={togglePlayPause}>
        {isPlaying
          ? <Pause color="black" size={32} fill="black" />
          : <Play color="black" size={32} fill="black" />}
      </Button>
      <Button variant="ghost" size="icon">
        <SkipForward size={18} fill="white" />
      </Button>
      <Button variant="ghost" size="icon">
        <Repeat size={18} />
      </Button>
    </div>
  )
}
