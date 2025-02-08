import React from 'react';

interface MousePosition {
  x: number | null
  y: number | null
}

let lastKnownMousePosition: MousePosition = { x: null, y: null };

export function useMousePosition(enabled: boolean) {
  const [
    mousePosition,
    setMousePosition,
  ] = React.useState<MousePosition>(lastKnownMousePosition);

  React.useEffect(() => {
    if (!enabled) {
      return;
    }

    const updateMousePosition = (ev: MouseEvent) => {
      setMousePosition({ x: ev.clientX, y: ev.clientY });
      lastKnownMousePosition = { x: ev.clientX, y: ev.clientY };
    };

    window.addEventListener('mousemove', updateMousePosition);

    return () => {
      window.removeEventListener('mousemove', updateMousePosition);
    };
  }, [enabled]);

  return mousePosition;
}

useMousePosition.get = (): MousePosition => {
  return lastKnownMousePosition;
};
