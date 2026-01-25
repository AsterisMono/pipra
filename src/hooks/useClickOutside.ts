import { type RefObject, useEffect, useRef } from 'react';

export function useClickOutside(
  elementRefs: RefObject<HTMLElement | null>[],
  callback: (event: MouseEvent) => void,
  /**
   * Ignore context menus.
   */
  excludeSelector: string = '[data-radix-menu-content]',
): void {
  const callbackRef = useRef(callback);
  callbackRef.current = callback;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      const target = event.target;

      if (!(target instanceof Node))
        return;

      if (excludeSelector && target instanceof Element) {
        const isExcluded = target.closest(excludeSelector);
        if (isExcluded)
          return;
      }

      if (elementRefs.every(elementRef => !elementRef.current?.contains(target))) {
        callbackRef.current?.(event);
      }
    };

    document.addEventListener('click', handleClickOutside, true);
    return () => document.removeEventListener('click', handleClickOutside, true);
  }, [elementRefs, excludeSelector]);
}
