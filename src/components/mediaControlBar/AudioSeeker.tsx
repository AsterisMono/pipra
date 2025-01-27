import type { SongOutput } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { isNil } from 'lodash-es';
import { useEffect, useState } from 'react';
import { Slider } from '~pipra/components/ui/slider';
import { geistMono } from '~pipra/lib/fonts';
import { formatMmSs } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function AudioSeeker({ nowPlaying }: { nowPlaying: SongOutput | null }) {
  const seek = usePipraPlaybackState(state => state.seek);
  const playState = usePipraPlaybackState(state => state.playState);
  const elapsed = usePipraPlaybackState(state => state.elapsed);
  const buffered = usePipraPlaybackState(state => state.buffered);
  const isWaiting = usePipraPlaybackState(state => state.isWaiting);
  const isErrored = usePipraPlaybackState(state => state.isErrored);

  const [value, setValue] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const canShowAudioProgress = playState !== 'stopped' && !isNil(nowPlaying);
  const bufferedPercentage = canShowAudioProgress ? buffered / nowPlaying.length * 100 : 0;

  useEffect(() => {
    if (!isDragging) {
      setValue(elapsed);
    }
  }, [isDragging, elapsed]);

  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <div className={`text-xs text-muted-foreground ${geistMono.className} min-w-max`}>
        {canShowAudioProgress ? formatMmSs(elapsed) : '--:--'}
      </div>
      {canShowAudioProgress
        ? (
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
                seek(draggedValue);
              }}
              max={nowPlaying.length}
              step={0.1}
              bufferedPercentage={bufferedPercentage}
              onThumbDrag={setIsDragging}
              isWaiting={isWaiting}
              isErrored={isErrored}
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
        {canShowAudioProgress ? formatMmSs(nowPlaying.length) : '--:--'}
      </div>
    </div>
  );
}
