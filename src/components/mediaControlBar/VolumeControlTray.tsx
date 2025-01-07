import { Volume2, VolumeX } from 'lucide-react'
import { Slider } from '~pipra/components/ui/slider'
import { usePlaybackState, usePlayControls } from '~pipra/hooks/usePipraPlayer'

function VolumeSlider() {
  const { volume } = usePlaybackState()
  const { setVolume } = usePlayControls()

  return (
    <div className="flex flex-row gap-2 w-32">
      {volume === 0 ? <VolumeX /> : <Volume2 />}
      <Slider
        defaultValue={[1]}
        value={[volume]}
        // TODO: there may be performance issues
        onValueChange={([value]) => setVolume(value)}
        max={1}
        min={0}
        step={0.01}
      />
    </div>
  )
}

export function VolumeControlTray() {
  return (
    <div className="flex flex-row justify-end">
      <VolumeSlider />
    </div>
  )
}
