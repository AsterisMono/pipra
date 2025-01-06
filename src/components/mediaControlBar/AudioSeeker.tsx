import { useEffect, useState } from 'react'
import { Slider } from '~pipra/components/ui/slider'
import { usePipraPlayerPlaybackControls, usePipraPlayerTimeControls } from '~pipra/hooks/usePipraPlayer'
import { geistMono } from '~pipra/lib/fonts'
import { formatMmSs } from '~pipra/lib/utils'

export function AudioSeeker() {
  const { seek } = usePipraPlayerPlaybackControls()
  const time = usePipraPlayerTimeControls()

  const [value, setValue] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  useEffect(() => {
    if (!isDragging && time) {
      setValue(time?.elapsed)
    }
  }, [isDragging, time])

  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <div className={`text-xs text-muted-foreground ${geistMono.className} min-w-max`}>
        {time ? formatMmSs(value) : '--:--'}
      </div>
      {time
        ? (
            <Slider
              defaultValue={[0]}
              value={[value]}
              /**
               * FIXME: onValueCommit wont fire when user click on the slider
               */
              onValueChange={([draggedValue]) => {
                setValue(draggedValue)
              }}
              onValueCommit={([draggedValue]) => {
                seek(draggedValue)
              }}
              max={time.duration}
              step={0.1}
              onThumbDrag={setIsDragging}
            />
          )
        : (
            <Slider
              defaultValue={[0]}
              value={[0]}
              max={180}
              step={0.1}
            />
          )}
      <div className={`text-xs text-muted-foreground ${geistMono.className} min-w-max`}>
        {time ? formatMmSs(time.duration) : '--:--'}
      </div>
    </div>
  )
}
