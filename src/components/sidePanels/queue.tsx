import { X } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { QueueItem } from '~pipra/components/musicItem/QueueItem';
import { Button } from '~pipra/components/ui/button';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function Queue({
  className,
}: {
  className?: string
}) {
  const toggleRightPanel = usePipraGlobalState(state => state.toggleRightPanel);
  const queue = usePipraPlaybackState(state => state.queue);
  const queueIndex = usePipraPlaybackState(state => state.queueIndex);
  const playState = usePipraPlaybackState(state => state.playState);
  const clearUnplayed = usePipraPlaybackState(state => state.clearUnplayed);

  const queueItems = queue;

  const headerRef = useRef<HTMLDivElement>(null);
  const scrollToTop = useCallback(() => headerRef.current?.scrollIntoView(), [headerRef]);

  return (
    <div className={cn('px-2 pt-2 flex flex-col min-h-0', className)} ref={headerRef}>
      <div className="h-12 px-2 flex flex-row items-center justify-between text-lg font-semibold flex-shrink-0">
        Queue
        <Button variant="ghost" size="icon" onClick={toggleRightPanel}>
          <X />
        </Button>
      </div>
      {playState !== 'stopped' && (
        <div className="flex-shrink-0">
          <div className="mt-6 mb-2 font-semibold px-2">
            Now Playing
          </div>
          <QueueItem songId={queue[queueIndex].songId} index={queueIndex} disableDrop />
        </div>
      )}
      <div className="mt-4 mb-2 px-2 flex flex-row justify-between items-center flex-shrink-0">
        <div className="font-semibold">Next Up</div>
        {/* pb-0.5: Add bottom padding to align baseline. */}
        {/* As UI designers we should trust our own very eyes instead of relying on numbers */}
        <Button variant="solidLink" className="text-muted-foreground p-0 pb-0.5 pr-2" onClick={clearUnplayed}>Clear Queue</Button>
      </div>
      <ScrollArea className="flex flex-col flex-1">
        {queueItems.map(({ songId, renderKey }, index) => (
          <QueueItem key={renderKey} songId={songId} index={index} scrollToTop={scrollToTop} />
        )).slice(playState === 'stopped' ? queueIndex : queueIndex + 1)}
      </ScrollArea>
    </div>
  );
}
