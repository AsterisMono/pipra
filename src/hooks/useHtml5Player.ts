import type { SongId } from '~pipra/types/branded';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

function getSongSource(songId: SongId) {
  return `/api/song/${songId}/stream`;
}

interface UseHtml5PlayerProps {
  next: () => void
  reportDuration: (duration: number) => void
  reportBuffered: (buffered: number) => void
  reportIsWaiting: (isWaiting: boolean) => void
  reportIsErrored: (isErrored: boolean) => void
}

export function useHtml5Player({ next, reportDuration, reportBuffered, reportIsWaiting, reportIsErrored }: UseHtml5PlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentSongId = useRef<SongId | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    audioRef.current = new Audio();
  }, []);

  useEffect(() => {
    audioRef.current!.addEventListener('ended', next);

    return () => {
      audioRef.current!.removeEventListener('ended', next);
    };
  }, [next]);

  const load = useCallback((songId: SongId) => {
    // DO NOT set duration to 0.
    // Keep the previous data to prevent UI from flickering.
    setIsPlaying(false);
    setIsReady(false);
    reportBuffered(0);
    reportIsWaiting(true);
    reportIsErrored(false);

    audioRef.current!.src = getSongSource(songId);
    currentSongId.current = songId;
  }, [reportBuffered, reportIsErrored, reportIsWaiting]);

  const unload = useCallback(() => {
    audioRef.current!.src = '';
  }, []);

  const reset = useCallback(() => {
    if (!currentSongId.current) {
      return;
    }
    unload();
    load(currentSongId.current);
  }, [load, unload, currentSongId]);

  const play = useCallback(() => {
    audioRef.current!.play().catch((error) => {
      if (error.name === 'AbortError') {
        /**
         * This happens when the player jumps to a new song.
         * We don't want to report an error in this case.
         */
        return;
      }
      toast.error(`Failed to play audio: ${error.message}`);
      console.error(error);
      reportIsErrored(true);
    });
  }, [reportIsErrored]);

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
      reportDuration(audio!.duration);
    };
    audio!.addEventListener('durationchange', durationListener);
    return () => {
      audio!.removeEventListener('durationchange', durationListener);
    };
  }, [reportDuration]);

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
        reportBuffered(audio!.buffered.end(audio!.buffered.length - 1));
      }
    };
    audio!.addEventListener('progress', bufferedListener);
    return () => {
      audio!.removeEventListener('progress', bufferedListener);
    };
  }, [reportBuffered]);

  useEffect(() => {
    const audio = audioRef.current;
    const errorListener = (error: { message: string }) => {
      toast.error(`HTML5 Player error: ${error.message}`);
      console.error(error);
      reportIsErrored(true);
    };
    audio!.addEventListener('error', errorListener);
    return () => {
      audio!.removeEventListener('error', errorListener);
    };
  }, [reportIsErrored]);

  useEffect(() => {
    const audio = audioRef.current;
    const waitingListener = () => reportIsWaiting(true);
    const playingListener = () => reportIsWaiting(false);
    audio!.addEventListener('waiting', waitingListener);
    audio!.addEventListener('playing', playingListener);
    return () => {
      audio!.removeEventListener('waiting', waitingListener);
      audio!.removeEventListener('playing', playingListener);
    };
  }, [reportIsWaiting]);

  return {
    load,
    unload,
    reset,
    play,
    pause,
    stop,
    seek,
    isPlaying,
    isReady,
    setVolume,
    getPosition,
  };
}
