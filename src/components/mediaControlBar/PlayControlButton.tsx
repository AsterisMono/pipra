import { ListEnd, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { Button } from '~pipra/components/ui/button';
import { usePlaybackState } from '~pipra/hooks/usePlaybackState';

export function PlayControlButton() {
  const playState = usePlaybackState(state => state.playState);
  const queueIndex = usePlaybackState(state => state.queueIndex);
  const repeat = usePlaybackState(state => state.repeat);
  const togglePlayPause = usePlaybackState(state => state.togglePlayPause);
  const next = usePlaybackState(state => state.next);
  const prev = usePlaybackState(state => state.prev);
  const shuffleQueue = usePlaybackState(state => state.shuffleQueue);
  const toggleRepeat = usePlaybackState(state => state.toggleRepeat);

  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <Button variant="ghost" size="icon" onClick={shuffleQueue}>
        <Shuffle size={18} />
      </Button>
      <Button variant="ghost" size="icon" onClick={prev} disabled={queueIndex === 0}>
        <SkipBack size={18} fill="white" />
      </Button>
      <Button className="h-8 w-8 rounded-full" onClick={togglePlayPause}>
        {playState === 'playing'
          ? <Pause color="black" size={32} fill="black" />
          : <Play color="black" size={32} fill="black" />}
      </Button>
      <Button variant="ghost" size="icon" onClick={next}>
        <SkipForward size={18} fill="white" />
      </Button>
      <Button variant="ghost" size="icon" onClick={toggleRepeat}>
        {
          repeat === 'none'
            ? <ListEnd size={18} />
            : repeat === 'all'
              ? <Repeat size={18} />
              : <Repeat1 size={18} />
        }
      </Button>
    </div>
  );
}
