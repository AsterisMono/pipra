import { Pause, Play, Repeat, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import { useGlobalAudioPlayer } from 'react-use-audio-player'
import { Button } from '~pipra/components/ui/button'

export function PlayControlButton() {
  const { playing, togglePlayPause } = useGlobalAudioPlayer()

  return (
    <div className="flex flex-row items-center justify-center gap-4">
      <Button variant="ghost" size="icon">
        <Shuffle size={18} />
      </Button>
      <Button variant="ghost" size="icon">
        <SkipBack size={18} fill="white" />
      </Button>
      <Button className="h-8 w-12" onClick={togglePlayPause}>
        {playing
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
