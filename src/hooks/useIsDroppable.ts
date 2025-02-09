import { useDndContext } from '@dnd-kit/core';
import { droppableAccepts, type DroppableData } from '~pipra/lib/dnd/draggableData.types';

export function useIsDroppable(droppableType: DroppableData['type']) {
  const { active } = useDndContext();

  if (!active?.data.current) {
    return false;
  }

  return droppableAccepts[droppableType].includes(active.data.current.type);
}
