import type {
  UniqueIdentifier,
} from '@dnd-kit/core';
import type { SongId } from '~pipra/types/branded';
import {
  closestCenter,
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  restrictToFirstScrollableAncestor,
  restrictToVerticalAxis,
} from '@dnd-kit/modifiers';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Trash2, X } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { SongContextMenu } from '~pipra/components/contextMenus/SongContextMenu';
import { QueueIndexContext, SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { MusicItemSkeleton } from '~pipra/components/musicItem';
import { Button } from '~pipra/components/ui/button';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { withStates } from '~pipra/lib/withStates';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { SongItem } from '../musicItem/SongItem';

const QueueItem = withStates({
  Success: ({ songId, index, renderKey, scrollToTop }: { songId: SongId, index: number, renderKey: UniqueIdentifier, scrollToTop?: () => void }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
    } = useSortable({ id: renderKey });

    const style = {
      // https://github.com/clauderic/dnd-kit/issues/817
      transform: CSS.Translate.toString(transform),
      transition,
    };

    const [data] = trpc.musicRegistry.getSong.useSuspenseQuery({ id: songId });

    // TODO: graceful error handling
    if (!data)
      throw new Error('Song not found');

    const remove = usePipraPlaybackState(state => state.remove);
    const jump = usePipraPlaybackState(state => state.jump);

    return (
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            className="flex flex-row items-center group hover:bg-muted px-2 py-2 rounded-sm hover:z-10 group/container relative"
            style={style}
            onDoubleClick={() => {
              jump(index);
              scrollToTop?.();
            }}
          >
            <SongItem song={data} className="flex-1" ref={setNodeRef} {...listeners} {...attributes} />
            <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100" onClick={() => remove(index)}>
              <Trash2 />
            </Button>
          </div>
        </ContextMenuTrigger>
        <QueueIndexContext value={index}>
          <SelectedSongContext value={[data]}>
            <SongContextMenu />
          </SelectedSongContext>
        </QueueIndexContext>
      </ContextMenu>
    );
  },
  Pending: <MusicItemSkeleton className="px-2 py-2" />,
});

export function Queue({
  className,
}: {
  className?: string
}) {
  const toggleRightPanel = usePipraGlobalState(state => state.toggleRightPanel);
  const queue = usePipraPlaybackState(state => state.queue);
  const queueIndex = usePipraPlaybackState(state => state.queueIndex);
  const playState = usePipraPlaybackState(state => state.playState);
  const moveInQueue = usePipraPlaybackState(state => state.moveInQueue);
  const clearUnplayed = usePipraPlaybackState(state => state.clearUnplayed);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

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
          <QueueItem songId={queue[queueIndex].songId} index={queueIndex} renderKey={queue[queueIndex].renderKey} />
        </div>
      )}
      <div className="mt-4 mb-2 px-2 flex flex-row justify-between items-center flex-shrink-0">
        <div className="font-semibold">Next Up</div>
        {/* pb-0.5: Add bottom padding to align baseline. */}
        {/* As UI designers we should trust our own very eyes instead of relying on numbers */}
        <Button variant="solidLink" className="text-muted-foreground p-0 pb-0.5 pr-2" onClick={clearUnplayed}>Clear Queue</Button>
      </div>
      <ScrollArea className="flex flex-col flex-1">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis, restrictToFirstScrollableAncestor]}
          onDragEnd={({ active, over }) => {
            if (!over || active.id === over.id)
              return;
            const activeIndex = queueItems.findIndex(item => item.renderKey === active.id);
            const overIndex = queueItems.findIndex(item => item.renderKey === over.id);
            moveInQueue(activeIndex, overIndex);
          }}
        >
          <SortableContext
            items={queueItems.map(item => item.renderKey)}
            strategy={verticalListSortingStrategy}
          >
            {queueItems.map(({ songId, renderKey }, index) => (
              <QueueItem key={renderKey} songId={songId} index={index} renderKey={renderKey} scrollToTop={scrollToTop} />
            )).slice(playState === 'stopped' ? queueIndex : queueIndex + 1)}
          </SortableContext>
        </DndContext>
      </ScrollArea>
    </div>
  );
}
