import { useEffect, useRef, useState } from 'react'
import { useGlobalAudioPlayer } from 'react-use-audio-player'
import { Slider } from '~pipra/components/ui/slider'

function useAudioTime(updateInterval: number = 1000) {
  const frameRef = useRef<number>(0)
  const lastUpdateRef = useRef<number>(0)
  const [pos, setPos] = useState(0)
  const { getPosition, playing } = useGlobalAudioPlayer()

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (timestamp - lastUpdateRef.current >= updateInterval) {
        setPos(getPosition())
        lastUpdateRef.current = timestamp
      }
      frameRef.current = requestAnimationFrame(animate)
    }

    if (playing) {
      frameRef.current = window.requestAnimationFrame(animate)
    }

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current)
      }
    }
  }, [getPosition, playing, updateInterval])

  return {
    pos,
    updateNow: () => {
      setPos(getPosition())
    },
  }
}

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
  )
}
