/* eslint-disable no-console */
import type { HowlOptions } from 'howler';
import type { SongId } from '~pipra/types/branded';
import { Howl } from 'howler';
import { useCallback, useRef } from 'react';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { useLocalPlaybackState } from '~pipra/hooks/usePlaybackState';

interface HowlerState {
  duration: number
  isPlaying: boolean
  isReady: boolean
}

interface HowlerActions {
  setDuration: (duration: number) => void
  setIsPlaying: (isPlaying: boolean) => void
  setIsReady: (isReady: boolean) => void
  reset: () => void
}

const initialState: HowlerState = {
  duration: 0,
  isPlaying: false,
  isReady: false,
};

const useHowlerState = create<HowlerState & HowlerActions>()(
  immer(set => ({
    ...initialState,
    setDuration: duration =>
      set((state) => { state.duration = duration; }),
    setIsPlaying: isPlaying =>
      set((state) => { state.isPlaying = isPlaying; }),
    setIsReady: isReady =>
      set((state) => { state.isReady = isReady; }),
    reset: () =>
      set(initialState),
  })),
);

function getSongSource(songId: SongId) {
  return `/api/song/${songId}/stream`;
}

/**
 * Howler.js player
 *
 * @deprecated this has bugs. DO NOT USE.
 */
export function useHowlerPlayer() {
  const howler = useRef<Howl | null>(null);
  const next = useLocalPlaybackState(state => state.next);

  const {
    duration,
    isPlaying,
    isReady,
    setDuration,
    setIsPlaying,
    setIsReady,
    reset,
  } = useHowlerState();

  const getHowlerOptions = useCallback((songId: SongId): HowlOptions => {
    return {
      src: [getSongSource(songId)],
      html5: true,
      autoplay: false,
      format: ['mp3'],
      onload: () => {
        setIsReady(true);
        setDuration(howler.current!.duration());
      },
      onplay: () => {
        setIsPlaying(true);
      },
      onpause: () => {
        setIsPlaying(false);
      },
      onstop: () => {
        setIsPlaying(false);
      },
      onend: next,
    };
  }, [next, setDuration, setIsPlaying, setIsReady]);

  const load = useCallback((songId: SongId) => {
    howler.current = new Howl(getHowlerOptions(songId));
    console.log('[Howler] Loaded with songId', songId);
  }, [getHowlerOptions]);

  const unload = useCallback(() => {
    if (howler.current?.state() !== 'unloaded') {
      console.log('[Howler] Unloading', howler.current);
      howler.current?.unload();
      howler.current = null;
      reset();
    }
  }, [reset]);

  const play = useCallback(() => {
    howler.current?.play();
  }, []);

  const pause = useCallback(() => {
    howler.current?.pause();
  }, []);

  const stop = useCallback(() => {
    howler.current?.stop();
  }, []);

  const seek = useCallback((position: number) => {
    howler.current?.seek(position);
  }, []);

  const setVolume = useCallback((volume: number) => {
    howler.current?.volume(volume);
  }, []);

  const getPosition = useCallback(() => {
    return howler.current?.seek() ?? 0;
  }, []);

  return {
    load,
    unload,
    play,
    pause,
    stop,
    duration,
    seek,
    isPlaying,
    isReady,
    setVolume,
    getPosition,
  };
}
