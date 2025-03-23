import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import { isNil, uniq } from 'lodash-es';
import { X } from 'lucide-react';
import { useCallback, useDeferredValue, useRef, useState } from 'react';
import { SelectedQueueIndexContext, SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { QueueItem } from '~pipra/components/musicItem/QueueItem';
import { QueueEmpty } from '~pipra/components/sidePanels/queue/QueueEmpty';
import { Button } from '~pipra/components/ui/button';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { useClickOutside } from '~pipra/hooks/useClickOutside';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export function Queue({
  className,
}: {
  className?: string
}) {
  const toggleRightPanel = usePipraGlobalState(state => state.toggleRightPanel);

  // Defer this to avoid jarring layout changes when queue songs are being refetched.
  const queue = useDeferredValue(
    usePipraPlaybackState(state => state.queue),
  );
  const songIds = uniq(queue.map(it => it.songId));
  const queueIndex = usePipraPlaybackState(state => state.queueIndex);
  const clearUnplayed = usePipraPlaybackState(state => state.clearUnplayed);
  const jump = usePipraPlaybackState(state => state.jump);
  const remove = usePipraPlaybackState(state => state.remove);

  const [queueUniqueSongs] = trpc.useSuspenseQueries(t =>
    // This is probably fine because the cache will be reset on app reload anyway
    songIds.map(id => t.musicRegistry.getSong({ id }, { staleTime: Infinity })),
  );
  const queueSongMap: Map<SongId, SongOutput> = new Map(queueUniqueSongs.map((it) => {
    if (isNil(it)) {
      throw new Error('Failed to fetch queue: some song is gone from the database. Please reset state and reload');
    }
    return [it.id, it];
  }));
  const queueSongs = queue.map(it => queueSongMap.get(it.songId)!);

  const headerRef = useRef<HTMLDivElement>(null);
  const scrollToTop = useCallback(() => headerRef.current?.scrollIntoView(), [headerRef]);

  const [selectedQueueIndexes, setSelectedQueueIndexes] = useState<number[]>([]);
  const selectedSongs = selectedQueueIndexes.map(it => queueSongs[it]);

  const toggleQueueIndexSelection = (index: number) =>
    setSelectedQueueIndexes(prev =>
      prev.includes(index) ? prev.filter(it => it !== index) : [...prev, index],
    );

  const handleQueueItemClick = (index: number) => (event: React.MouseEvent) => {
    const isMultiSelectKeyPressed = event.ctrlKey || event.metaKey;

    if (!isMultiSelectKeyPressed) {
      setSelectedQueueIndexes([index]);
    }
    else {
      toggleQueueIndexSelection(index);
    }
  };

  const handleQueueItemContextMenu = (index: number) => () => {
    if (!selectedQueueIndexes.includes(index)) {
      setSelectedQueueIndexes([index]);
    }
  };

  const queueRef = useRef<HTMLDivElement>(null);

  useClickOutside([queueRef], () => {
    // To prevent clearing the selection immediately when clicking on context menu items.
    setTimeout(() => setSelectedQueueIndexes([]));
  });

  return (
    <div className={cn('px-2 pt-2 flex flex-col min-h-0', className)} ref={headerRef}>
      <div className="h-12 px-2 flex flex-row items-center justify-between text-lg font-semibold flex-shrink-0">
        Queue
        <Button variant="ghost" size="icon" onClick={toggleRightPanel}>
          <X />
        </Button>
      </div>
      {queueSongs[queueIndex] && (
        <div className="flex-shrink-0">
          <div className="mt-6 mb-2 font-semibold px-2">
            Now Playing
          </div>
          <SelectedSongContext value={[queueSongs[queueIndex]]}>
            <QueueItem song={queueSongs[queueIndex]} index={queueIndex} disableInteraction />
          </SelectedSongContext>
        </div>
      )}
      <div className="mt-4 mb-2 px-2 flex flex-row justify-between items-center flex-shrink-0">
        <div className="font-semibold">Next Up</div>
        {/* pb-0.5: Add bottom padding to align baseline. */}
        <Button variant="solidLink" className="text-muted-foreground p-0 pb-0.5 pr-2" onClick={clearUnplayed}>Clear Queue</Button>
      </div>
      <SelectedSongContext value={selectedSongs}>
        <SelectedQueueIndexContext value={selectedQueueIndexes}>
          <ScrollArea className="flex flex-col flex-1" ref={queueRef}>
            {queueSongs.map((song, index) => (
              <QueueItem
                key={queue[index].renderKey}
                song={song}
                index={index}
                scrollToTop={scrollToTop}
                onClick={handleQueueItemClick(index)}
                onContextMenu={handleQueueItemContextMenu(index)}
                isSelected={selectedQueueIndexes.includes(index)}
                onDoubleClick={() => {
                  jump(index);
                  scrollToTop();
                }}
                onTrashCanClick={() => remove(index)}
              />
            )).slice(queueIndex + 1)}
            {queueSongs.length <= 1 && <QueueEmpty /> }
          </ScrollArea>
        </SelectedQueueIndexContext>
      </SelectedSongContext>
    </div>

  );
}
