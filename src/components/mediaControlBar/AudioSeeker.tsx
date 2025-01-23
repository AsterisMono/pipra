import { useEffect, useState } from 'react';
import { Slider } from '~pipra/components/ui/slider';
import { geistMono } from '~pipra/lib/fonts';
import { formatMmSs } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function AudioSeeker() {
  const reportElapsed = usePipraPlaybackState(state => state.reportElapsed);
  const playState = usePipraPlaybackState(state => state.playState);
  const elapsed = usePipraPlaybackState(state => state.elapsed);
  const duration = usePipraPlaybackState(state => state.duration);
  const buffered = usePipraPlaybackState(state => state.buffered);
  const isWaiting = usePipraPlaybackState(state => state.isWaiting);
  const isErrored = usePipraPlaybackState(state => state.isErrored);

  const [value, setValue] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const bufferedPercentage = buffered / duration * 100;

  const isStopped = playState === 'stopped';

  useEffect(() => {
    if (!isDragging) {
      setValue(elapsed);
    }
  }, [isDragging, elapsed]);

  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <div className={`text-xs text-muted-foreground ${geistMono.className} min-w-max`}>
        {isStopped ? '--:--' : formatMmSs(elapsed)}
      </div>
      {isStopped
        ? (
            <Slider
              defaultValue={[0]}
              value={[0]}
              max={180}
              step={0.1}
            />
          )
        : (
            <Slider
              defaultValue={[0]}
              value={[value]}
              /**
               * FIXME: onValueCommit wont fire when user click on the slider
               */
              onValueChange={([draggedValue]) => {
                setValue(draggedValue);
              }}
              onValueCommit={([draggedValue]) => {
                reportElapsed(draggedValue);
              }}
              max={duration}
              step={0.1}
              bufferedPercentage={bufferedPercentage}
              onThumbDrag={setIsDragging}
              isWaiting={isWaiting}
              isErrored={isErrored}
            />
          )}
      <div className={`text-xs text-muted-foreground ${geistMono.className} min-w-max`}>
        {isStopped ? '--:--' : formatMmSs(duration)}
      </div>
    </div>
  );
}
