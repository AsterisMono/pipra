import { useCallback, useEffect, useRef, useState } from 'react';
import { useGlobalAudioPlayer } from 'react-use-audio-player';

/**
 * @deprecated Use useHowlerPlayer instead
 */
export function useReactPlayerAudioPos(updateInterval = 1000) {
  const frameRef = useRef<number>(0);
  const lastUpdateRef = useRef<number>(0);
  const [pos, setPos] = useState(0);
  const { getPosition, playing } = useGlobalAudioPlayer();

  const updateAudioPos = useCallback(() => {
    setPos(getPosition());
  }, [getPosition]);

  useEffect(() => {
    const animate = (timestamp: number) => {
      if (timestamp - lastUpdateRef.current >= updateInterval) {
        updateAudioPos();
        lastUpdateRef.current = timestamp;
      }
      frameRef.current = requestAnimationFrame(animate);
    };

    if (playing) {
      frameRef.current = window.requestAnimationFrame(animate);
    }

    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, [getPosition, playing, updateAudioPos, updateInterval]);

  return {
    pos,
    updatePosNow: updateAudioPos,
  };
}
