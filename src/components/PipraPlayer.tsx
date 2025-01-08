/* eslint-disable no-console */
import { isNil } from 'lodash-es';
import { useEffect } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { useHowlerPlayer } from '~pipra/hooks/useHowlerPlayer';
import { useLocalPlaybackStateStore } from '~pipra/lib/zustandStores/playbackState';

export function PipraPlayer() {
  const {
    load,
    unload,
    play,
    pause,
    stop,
    duration,
    seek,
    isPlaying: audioPlayerIsPlaying,
    isReady: audioPlayerIsReady,
    setVolume: setAudioPlayerVolume,
    getPosition: getAudioPlayerPosition,
  } = useHowlerPlayer();
  const {
    queue,
    queueIndex,
    reportDuration,
    reportElapsed,
    seekTo,
    reportSeekFullfilled,
    volume,
    playState,
  } = useLocalPlaybackStateStore(useShallow(state => ({
    queue: state.queue,
    queueIndex: state.queueIndex,
    reportDuration: state.reportDuration,
    reportElapsed: state.reportElapsed,
    seekTo: state.seekTo,
    reportSeekFullfilled: state.reportSeekFullfilled,
    volume: state.volume,
    playState: state.playState,
  })));

  /**
   * The effects are ordered.
   * Do not change the order of these unless you know what you're doing!
   */
  // FIXME: 0108
  const currentSongId = queue[queueIndex]?.songId;
  useEffect(() => {
    if (currentSongId) {
      console.log('[Effect 1] Loading song', currentSongId);
      load(currentSongId);
    }
    return unload;
  }, [load, unload, currentSongId]);

  useEffect(() => {
    if (audioPlayerIsReady && !isNil(seekTo)) {
      console.log('[Effect 2] Seeked to: ', seekTo);
      seek(seekTo);
      reportSeekFullfilled();
    }
  }, [audioPlayerIsReady, seek, seekTo, reportSeekFullfilled]);

  /**
   * The set-volume effect needs to fire before the player starts playing
   * or there will be a volume spike on play.
   */
  useEffect(() => {
    if (audioPlayerIsReady) {
      console.log('[Effect 3] Setting audio player volume to: ', volume);
      setAudioPlayerVolume(volume);
    }
  }, [audioPlayerIsReady, volume, setAudioPlayerVolume]);

  useEffect(() => {
    if (audioPlayerIsReady) {
      if (playState === 'playing' && !audioPlayerIsPlaying) {
        console.log('[Effect 4] Playing');
        play();
      }
      else if (playState === 'paused' && audioPlayerIsPlaying) {
        console.log('[Effect 4] Pausing');
        pause();
      }
      else if (playState === 'stopped' && audioPlayerIsPlaying) {
        console.log('[Effect 4] Stopping');
        stop();
      }
    }
  }, [pause, play, stop, playState, audioPlayerIsReady, audioPlayerIsPlaying]);

  useEffect(() => {
    if (audioPlayerIsReady && duration) {
      console.log('[Effect 5] Duration reported: ', duration);
      reportDuration(duration);
    }
  }, [duration, reportDuration, audioPlayerIsReady]);

  useEffect(() => {
    if (audioPlayerIsReady && audioPlayerIsPlaying) {
      console.log('[Effect 6] Starting elapsed time reporting');
      reportElapsed(getAudioPlayerPosition());
      const timer = setInterval(() => {
        const position = getAudioPlayerPosition();
        console.log('[Effect 6] Elapsed time reported: ', position);
        reportElapsed(position);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [getAudioPlayerPosition, reportElapsed, audioPlayerIsReady, audioPlayerIsPlaying]);

  return <></>;
}
