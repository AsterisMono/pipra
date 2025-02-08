import type { DraggableData, DroppableData } from '~pipra/lib/dnd/draggableData.types';
import { useDndContext } from '@dnd-kit/core';
import { isNil } from 'lodash-es';
/**
 * Returns true if the droppable is compatible with the active draggable
 * @param thisDroppable - The droppable to check against
 * @returns true if the droppable is compatible with the active draggable, false otherwise. undefined if nothing is being dragged
 */
export function useIsDroppable(thisDroppable: DroppableData) {
  const { active } = useDndContext();

  if (!active || !active.data.current) {
    return {
      isDragging: false,
      isDroppable: false,
    };
  }

  const activeData = active.data.current as DraggableData;

  if (thisDroppable.type === 'disableDrop') {
    return {
      isDragging: !isNil(active),
      isDroppable: false,
    };
  }

  return {
    isDragging: !isNil(active),
    isDroppable: thisDroppable.accepts.includes(activeData.type),
  };
}
