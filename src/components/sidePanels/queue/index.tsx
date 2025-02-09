import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import { uniq } from 'lodash-es';
import { X } from 'lucide-react';
import { useCallback, useRef, useState } from 'react';
import { SongContextMenu } from '~pipra/components/contextMenus/SongContextMenu';
import { SelectedQueueIndexContext, SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { QueueItem } from '~pipra/components/musicItem/QueueItem';
import { QueueEmpty } from '~pipra/components/sidePanels/queue/QueueEmpty';
import { Button } from '~pipra/components/ui/button';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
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
  const queue = usePipraPlaybackState(state => state.queue);
  const queueIndex = usePipraPlaybackState(state => state.queueIndex);
  const clearUnplayed = usePipraPlaybackState(state => state.clearUnplayed);
  const jump = usePipraPlaybackState(state => state.jump);
  const remove = usePipraPlaybackState(state => state.remove);

  const [queueUniqueSongs] = trpc.musicRegistry.getManySongs.useSuspenseQuery({ ids: uniq(queue.map(it => it.songId)) });
  const queueSongMap: Map<SongId, SongOutput> = new Map(queueUniqueSongs.map(it => [it.id, it]));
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
    <SelectedSongContext value={selectedSongs}>
      <SelectedQueueIndexContext value={selectedQueueIndexes}>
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
              <QueueItem song={queueSongs[queueIndex]} index={queueIndex} disableDrop />
            </div>
          )}
          <div className="mt-4 mb-2 px-2 flex flex-row justify-between items-center flex-shrink-0">
            <div className="font-semibold">Next Up</div>
            {/* pb-0.5: Add bottom padding to align baseline. */}
            <Button variant="solidLink" className="text-muted-foreground p-0 pb-0.5 pr-2" onClick={clearUnplayed}>Clear Queue</Button>
          </div>
          <ScrollArea className="flex flex-col flex-1" ref={queueRef}>
            {queueSongs.map((song, index) => (
              <ContextMenu key={queue[index].renderKey}>
                <ContextMenuTrigger asChild>
                  <QueueItem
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
                </ContextMenuTrigger>
                <SongContextMenu />
              </ContextMenu>
            )).slice(queueIndex + 1)}
            {queueSongs.length <= 1 && <QueueEmpty /> }
          </ScrollArea>
        </div>
      </SelectedQueueIndexContext>
    </SelectedSongContext>
  );
}
