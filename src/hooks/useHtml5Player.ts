import type { SongId } from '~pipra/types/branded';
import { useCallback, useEffect, useRef, useState } from 'react';

function getSongSource(songId: SongId) {
  return `/api/song/${songId}/stream`;
}

export function useHtml5Player({ next }: { next: () => void }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [duration, setDuration] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [buffered, setBuffered] = useState(0);
  const [isWaiting, setIsWaiting] = useState(false);
  const [isErrored, setIsErrored] = useState(false);

  useEffect(() => {
    audioRef.current = new Audio();
    audioRef.current!.addEventListener('ended', next);

    return () => {
      audioRef.current!.removeEventListener('ended', next);
    };
  }, [next]);

  const load = useCallback((songId: SongId) => {
    setDuration(null);
    setIsPlaying(false);
    setIsReady(false);
    setBuffered(0);
    setIsWaiting(false);
    setIsErrored(false);

    audioRef.current!.src = getSongSource(songId);
  }, []);

  const unload = useCallback(() => {
    audioRef.current!.src = '';
  }, []);

  const play = useCallback(() => {
    audioRef.current!.play();
  }, []);

  const pause = useCallback(() => {
    audioRef.current!.pause();
  }, []);

  const stop = useCallback(() => {
    audioRef.current!.pause();
    audioRef.current!.currentTime = 0;
  }, []);

  const seek = useCallback((time: number) => {
    audioRef.current!.currentTime = time;
  }, []);

  const setVolume = useCallback((volume: number) => {
    audioRef.current!.volume = volume;
  }, []);

  const getPosition = useCallback(() => {
    return audioRef.current!.currentTime;
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const durationListener = () => {
      setDuration(audio!.duration);
    };
    audio!.addEventListener('durationchange', durationListener);
    return () => {
      audio!.removeEventListener('durationchange', durationListener);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const playStateListener = () => setIsPlaying(true);
    const stopStateListener = () => setIsPlaying(false);

    audio!.addEventListener('playing', playStateListener);
    audio!.addEventListener('pause', stopStateListener);
    audio!.addEventListener('ended', stopStateListener);
    return () => {
      audio!.removeEventListener('playing', playStateListener);
      audio!.removeEventListener('pause', stopStateListener);
      audio!.removeEventListener('ended', stopStateListener);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const readyStateListener = () => setIsReady(true);
    audio!.addEventListener('canplay', readyStateListener);
    return () => {
      audio!.removeEventListener('canplay', readyStateListener);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const bufferedListener = () => {
      if (audio!.buffered.length > 0) {
        setBuffered(audio!.buffered.end(audio!.buffered.length - 1));
      }
    };
    audio!.addEventListener('progress', bufferedListener);
    return () => {
      audio!.removeEventListener('progress', bufferedListener);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const errorListener = () => setIsErrored(true);
    audio!.addEventListener('error', errorListener);
    return () => {
      audio!.removeEventListener('error', errorListener);
    };
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    const waitingListener = () => setIsWaiting(true);
    const playingListener = () => setIsWaiting(false);
    audio!.addEventListener('waiting', waitingListener);
    audio!.addEventListener('playing', playingListener);
    return () => {
      audio!.removeEventListener('waiting', waitingListener);
      audio!.removeEventListener('playing', playingListener);
    };
  }, []);

  return {
    load,
    unload,
    play,
    pause,
    stop,
    duration,
    buffered,
    seek,
    isPlaying,
    isReady,
    setVolume,
    getPosition,
    isWaiting,
    isErrored,
  };
}
