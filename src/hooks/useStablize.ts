import { useRef } from 'react';

export function useStablizedArray<T>(data: T[]) {
  const dataRef = useRef<T[]>([]);

  const areArraysEqual = (arr1: T[], arr2: T[]) => {
    if (arr1.length !== arr2.length)
      return false;
    return arr1.every((item, index) => Object.is(item, arr2[index]));
  };

  if (!areArraysEqual(dataRef.current, data)) {
    dataRef.current.length = 0;
    dataRef.current.push(...data);
  }

  return dataRef.current;
}
