import { useDndContext } from '@dnd-kit/core';
import { isNil } from 'lodash-es';

export function useIsDragging() {
  const { active } = useDndContext();
  return !isNil(active);
}
