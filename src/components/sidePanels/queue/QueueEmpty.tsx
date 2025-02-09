import type { DroppableData } from '~pipra/lib/dnd/draggableData.types';
import { useDroppable } from '@dnd-kit/core';
import { useIsDroppable } from '~pipra/hooks/useIsDroppable';
import { cn } from '~pipra/lib/utils';

export function QueueEmpty() {
  const { setNodeRef: setDroppableRef } = useDroppable({
    id: `queueItemDroppable-emptyQueue`,
    data: {
      type: 'emptyQueue',
    } satisfies DroppableData,
  });

  const isDroppable = useIsDroppable('emptyQueue');

  return (
    // FIXME: hardcoded height
    <div className={cn('flex flex-col items-center flex-1 h-96', isDroppable && 'animate-pulse')} ref={setDroppableRef}>
      <div className="text-muted-foreground text-sm">{isDroppable ? 'Drop to add song' : 'No songs in queue.'}</div>
    </div>
  );
}
