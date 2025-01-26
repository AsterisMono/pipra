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
  restrictToVerticalAxis,
} from '@dnd-kit/modifiers';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { isNil } from 'lodash-es';
import { Trash2, X } from 'lucide-react';
import { useCallback, useRef } from 'react';
import { SongItemDisplay } from '~pipra/components/ItemDisplay';
import { SongContextMenu } from '~pipra/components/SongContextMenu';
import { Button } from '~pipra/components/ui/button';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

function QueueItemSkeleton() {
  return (
    <div className="flex flex-row items-center gap-4 rounded-md px-2 py-2">
      <Skeleton className="h-12 w-12 flex-shrink-0" />
      <div className="flex-1 min-w-0 flex flex-col gap-2">
        <Skeleton className="h-4 w-36" />
        <Skeleton className="h-3 w-16" />
      </div>
    </div>
  );
}

export function QueueItem({ songId, index, renderKey, scrollToTop }: { songId: SongId, index: number, renderKey: UniqueIdentifier, scrollToTop?: () => void }) {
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

  const { data, isLoading } = trpc.musicRegistry.getSong.useQuery({ id: songId });

  const remove = usePipraPlaybackState(state => state.remove);
  const jump = usePipraPlaybackState(state => state.jump);

  return (isLoading || isNil(data))
    ? <QueueItemSkeleton />
    : (
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <div
              className="flex flex-row items-center group hover:bg-muted px-2 py-2 rounded-sm hover:z-10 group/container"
              style={style}
              onDoubleClick={() => {
                jump(index);
                scrollToTop?.();
              }}
            >
              <SongItemDisplay song={data} className="flex-1" ref={setNodeRef} {...listeners} {...attributes} />
              <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100" onClick={() => remove(index)}>
                <Trash2 />
              </Button>
            </div>
          </ContextMenuTrigger>
          <SongContextMenu song={data} queueIndex={index} />
        </ContextMenu>
      );
}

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
    <div className={cn('px-2 py-2 flex flex-col', className)} ref={headerRef}>
      <div className="h-12 px-2 flex flex-row items-center justify-between text-lg font-semibold">
        Queue
        <Button variant="ghost" size="icon" onClick={toggleRightPanel}>
          <X />
        </Button>
      </div>
      {playState !== 'stopped' && (
        <>
          <div className="mt-6 mb-2 font-semibold px-2">
            Now Playing
          </div>
          <QueueItem songId={queue[queueIndex].songId} index={queueIndex} renderKey={queue[queueIndex].renderKey} />
        </>
      )}
      <div className="mt-4 mb-2 px-2 flex flex-row justify-between items-center">
        <div className="font-semibold">Next Up</div>
        {/* pb-0.5: Add bottom padding to align baseline. */}
        {/* As UI designers we should trust our own very eyes instead of relying on numbers */}
        <Button variant="solidLink" className="text-muted-foreground p-0 pb-0.5 pr-2" onClick={clearUnplayed}>Clear Queue</Button>
      </div>
      <div className="flex flex-col">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          modifiers={[restrictToVerticalAxis]}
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
      </div>
    </div>
  );
}
