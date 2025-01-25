import { ListEnd, Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '~pipra/components/ui/button';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function PlayControlButton() {
  const playState = usePipraPlaybackState(state => state.playState);
  const queueIndex = usePipraPlaybackState(state => state.queueIndex);
  const repeat = usePipraPlaybackState(state => state.repeat);
  const togglePlayPause = usePipraPlaybackState(state => state.togglePlayPause);
  const next = usePipraPlaybackState(state => state.next);
  const prev = usePipraPlaybackState(state => state.prev);
  const shuffleQueue = usePipraPlaybackState(state => state.shuffleQueue);
  const toggleRepeat = usePipraPlaybackState(state => state.toggleRepeat);

  return (
    <div className="flex flex-row items-center justify-center gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => {
          shuffleQueue();
          toast.success('Queue shuffled!');
        }}
      >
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
