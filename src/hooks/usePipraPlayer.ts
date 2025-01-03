import type { SongId } from '~pipra/types/branded';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useGlobalAudioPlayer } from 'react-use-audio-player';
import { usePipraGlobalState } from '~pipra/lib/zustandStores';

export function getSongSource(songId: SongId) {
  return `/api/stream/${songId}`;
}

export function usePipraPlayerPlaybackControls() {
  const { load, play, pause, stop, togglePlayPause, seek } = useGlobalAudioPlayer();

  const loadSong = useCallback((songId: SongId, autoplay = true) =>
    load(
      getSongSource(songId),
      {
        format: 'mp3',
        html5: true,
        autoplay,
      },
    ), [load]);

  return {
    load: loadSong,
    play,
    pause,
    stop,
    togglePlayPause,
    seek,
  };
}

export function usePipraPlayerVolumeControls() {
  const { volume, setVolume } = useGlobalAudioPlayer();
  return {
    volume,
    setVolume,
  };
}

export function usePipraPlayerNowPlaying() {
  const { playing, duration } = useGlobalAudioPlayer();
  const nowPlayingSong = usePipraGlobalState(state => state.nowPlaying);

  return {
    isPlaying: playing,
    nowPlayingSong,
    duration,
  };
}

export function usePipraPlayerAudioPos(updateInterval = 1000) {
  const frameRef = useRef<number>(0);
  const lastUpdateRef = useRef<number>(0);
  const [pos, setPos] = useState(0);
  const { getPosition, playing } = useGlobalAudioPlayer();

  const updateAudioPos = useCallback(() => {
    setPos(Math.round(getPosition()));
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
