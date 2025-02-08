import type { ClientRect } from '@dnd-kit/core';
import { isNil } from 'lodash-es';
import { useMousePosition } from '~pipra/hooks/useMousePosition';

export function useUpperLowerPosition(enabled: boolean, rect: ClientRect | null) {
  const { y } = useMousePosition(enabled);
  if (isNil(y) || isNil(rect)) {
    return null;
  }

  return getUpperLowerPosition(rect);
}

export function getUpperLowerPosition(rect: ClientRect | null) {
  const { y } = useMousePosition.get();
  if (isNil(y) || isNil(rect)) {
    return null;
  }

  const middleY = rect.top + rect.height / 2;
  if (y > rect.top && y < middleY) {
    return 'upper';
  }
  if (y > middleY && y < rect.top + rect.height) {
    return 'lower';
  }
  return null;
}
export function getTargetIndex(upperLowerPosition: 'upper' | 'lower' | null, thisIndex: number) {
  const insertIndex = upperLowerPosition === 'upper'
    ? thisIndex
    : upperLowerPosition === 'lower'
      ? thisIndex + 1
      : null;
  return insertIndex;
}
