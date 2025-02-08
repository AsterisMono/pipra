import type { DraggableData, DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { SongId } from '~pipra/types/branded';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useCombinedRefs } from '@dnd-kit/utilities';
import { Trash2 } from 'lucide-react';
import { SongContextMenu } from '~pipra/components/contextMenus/SongContextMenu';
import { QueueIndexContext, SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { MusicItemSkeleton } from '~pipra/components/musicItem';
import { Button } from '~pipra/components/ui/button';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { useIsDroppable } from '~pipra/hooks/useIsDroppable';
import { useUpperLowerPosition } from '~pipra/hooks/useUpperLowerPosition';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { withStates } from '~pipra/lib/withStates';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { SongItem } from '../musicItem/SongItem';

export const QueueItem = withStates({
  Success: ({ songId, index, scrollToTop, disableDrop }: { songId: SongId, index: number, scrollToTop?: () => void, disableDrop?: boolean }) => {
    const [data] = trpc.musicRegistry.getSong.useSuspenseQuery({ id: songId });

    // TODO: graceful error handling
    if (!data)
      throw new Error('Song not found');

    const { attributes, listeners, setNodeRef: setDraggableRef } = useDraggable({
      id: `queueItemDraggable-${index}-${data.id}`,
      data: {
        type: 'queueItem',
        songs: [data],
        queueIndex: index,
      } satisfies DraggableData,
    });

    const { setNodeRef: setDroppableRef, isOver, rect } = useDroppable({
      id: `queueItemDroppable-${index}-${data.id}`,
      data: {
        type: 'queueItem',
        queueIndex: index,
      } satisfies DroppableData,
      disabled: disableDrop,
    });

    const isDroppable = useIsDroppable('queueItem');

    const upperLowerPosition = useUpperLowerPosition(isDroppable && isOver, rect?.current);

    const dropIndicatorClassName = cn(
      // Witchcraft by LLM.
      isDroppable && isOver && (
        upperLowerPosition === 'upper'
          ? 'before:absolute before:left-0 before:right-0 before:top-[0px] before:h-0.5 before:bg-primary relative'
          : upperLowerPosition === 'lower'
            ? 'after:absolute after:left-0 after:right-0 after:top-[100%] after:h-0.5 after:bg-primary relative'
            : ''
      ),
    );

    const remove = usePipraPlaybackState(state => state.remove);
    const jump = usePipraPlaybackState(state => state.jump);

    const combinedRefs = useCombinedRefs(setDraggableRef, setDroppableRef);

    return (
      <ContextMenu>
        <ContextMenuTrigger asChild>
          <div
            className={cn('flex flex-row items-center group hover:bg-muted px-2 py-2 rounded-sm hover:z-10 group/container relative', dropIndicatorClassName)}
            onDoubleClick={() => {
              jump(index);
              scrollToTop?.();
            }}
            ref={combinedRefs}
            {...attributes}
            {...listeners}
          >
            <SongItem song={data} className="flex-1" />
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
