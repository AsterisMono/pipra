import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';

export function useInfiniteScroll(fetchNextPage?: () => void) {
  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView) {
      fetchNextPage?.();
    }
  }, [inView, fetchNextPage]);

  return ref;
}
