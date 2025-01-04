import { useEffect, useState } from 'react'
import { Slider } from '~pipra/components/ui/slider'
import { usePipraPlayerPlaybackControls, usePipraPlayerTimeControls } from '~pipra/hooks/usePipraPlayer'
import { geistMono } from '~pipra/lib/fonts'
import { formatMmSs } from '~pipra/lib/utils'

export function AudioSeeker() {
  const { seek } = usePipraPlayerPlaybackControls()
  const { duration, elapsed } = usePipraPlayerTimeControls()

  const [value, setValue] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    if (!isDragging) {
      setValue(elapsed)
    }
  }, [elapsed, isDragging])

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
