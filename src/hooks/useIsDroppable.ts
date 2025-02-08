import type { DraggableData, DraggableEntity } from '~pipra/lib/dnd/draggableData.types';
import { useDndContext } from '@dnd-kit/core';

export function useIsDroppable(accepts: DraggableEntity[]) {
  const { active } = useDndContext();

  if (!active?.data.current) {
    return false;
  }

  const activeData = active.data.current as DraggableData;
  return accepts.includes(activeData.type);
}
