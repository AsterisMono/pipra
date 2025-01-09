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
import { Play, Trash2, X } from 'lucide-react';
import { memo } from 'react';
import { Avatar, AvatarFallback, SongCoverImage } from '~pipra/components/ui/avatar';
import { Button } from '~pipra/components/ui/button';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { usePlaybackState } from '~pipra/hooks/usePlaybackState';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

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

export const QueueItem = memo(({ songId, index, renderKey }: { songId: SongId, index: number, renderKey: UniqueIdentifier }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: renderKey });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const { data, isLoading } = trpc.musicRegistry.getSong.useQuery({ id: songId });
  const remove = usePlaybackState(state => state.remove);
  const replaceCurrentSong = usePlaybackState(state => state.replaceCurrentSong);

  return (isLoading || isNil(data))
    ? <QueueItemSkeleton />
    : (
        <div className="flex flex-row items-center gap-4 rounded-md px-2 py-2 hover:bg-muted group hover:z-10" style={style}>
          <Avatar className="h-12 w-12 flex-shrink-0 relative cursor-pointer" onClick={() => replaceCurrentSong(songId)}>
            <SongCoverImage songId={data.id} />
            <AvatarFallback>{data.title.charAt(0)}</AvatarFallback>
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center">
              <Play className="w-6 h-6 text-white" />
            </div>
          </Avatar>
          <div className="flex-1 min-w-0 flex flex-col" ref={setNodeRef} {...attributes} {...listeners}>
            <div className="text-base truncate">{data.title}</div>
            <div className="text-sm text-muted-foreground truncate">{data.artists.map(artist => artist.name).join(', ')}</div>
          </div>
          <Button variant="ghost" size="icon" className="flex-shrink-0 ml-auto opacity-0 group-hover:opacity-100" onClick={() => remove(index)}>
            <Trash2 />
          </Button>
        </div>
      );
}, (prevProps, nextProps) => prevProps.songId === nextProps.songId);

export function Queue({
  className,
}: {
  className?: string
}) {
  const toggleRightPanel = usePipraGlobalState(state => state.toggleRightPanel);
  const queue = usePlaybackState(state => state.queue);
  const queueIndex = usePlaybackState(state => state.queueIndex);
  const playState = usePlaybackState(state => state.playState);
  const moveInQueue = usePlaybackState(state => state.moveInQueue);

  const sensors = useSensors(
    useSensor(PointerSensor),
  );

  const queueItems = queue;

  return (
    <div className={cn('px-2 py-2 flex flex-col', className)}>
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
      <div className="mt-4 mb-2 font-semibold px-2">
        Next Up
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
            {queueItems.map(({ songId, renderKey }) => (
              <QueueItem key={renderKey} songId={songId} index={queueIndex} renderKey={renderKey} />
            )).slice(playState === 'stopped' ? queueIndex : queueIndex + 1)}
          </SortableContext>
        </DndContext>
      </div>
    </div>
  );
}
