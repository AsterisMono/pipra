import { useEffect, useState } from 'react'
import { useGlobalAudioPlayer } from 'react-use-audio-player'
import { Slider } from '~pipra/components/ui/slider'
import { useAudioTime } from '~pipra/hooks/useAudioTime'
import { geistMono } from '~pipra/lib/fonts'
import { formatMmSs } from '~pipra/lib/utils'

export function AudioSeeker() {
  const { pos, updateNow } = useAudioTime()
  const { seek, duration } = useGlobalAudioPlayer()

  const [value, setValue] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    if (!isDragging) {
      setValue(pos)
    }
  }, [pos, isDragging])

  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <div className={`text-xs text-muted-foreground ${geistMono.className}`}>
        {formatMmSs(value)}
      </div>
      <Slider
        defaultValue={[0]}
        value={[value]}
        onValueChange={([time]) => {
          setValue(time)
        }}
        onValueCommit={([time]) => {
          seek(time)
          updateNow()
        }}
        max={duration}
        step={0.1}
        onThumbDrag={setIsDragging}
      />
      <div className={`text-xs text-muted-foreground ${geistMono.className}`}>
        {formatMmSs(duration)}
      </div>
    </div>
  )
}
