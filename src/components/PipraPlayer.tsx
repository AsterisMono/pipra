/* eslint-disable no-console */
import { isNil } from 'lodash-es';
import { useEffect } from 'react';
import { useHtml5Player } from '~pipra/hooks/useHtml5Player';
import { useLocalPlaybackState } from '~pipra/hooks/usePlaybackState';
import { nowPlayingSelector } from '~pipra/lib/zustandStores/playbackState/selectors';

export function PipraPlayer() {
  const playState = useLocalPlaybackState(state => state.playState);
  const reportDuration = useLocalPlaybackState(state => state.reportDuration);
  const reportElapsed = useLocalPlaybackState(state => state.reportElapsed);
  const seekTo = useLocalPlaybackState(state => state.seekTo);
  const reportSeekFullfilled = useLocalPlaybackState(state => state.reportSeekFullfilled);
  const volume = useLocalPlaybackState(state => state.volume);
  const nowPlayingSong = useLocalPlaybackState(nowPlayingSelector);
  const next = useLocalPlaybackState(state => state.next);
  const reportBuffered = useLocalPlaybackState(state => state.reportBuffered);
  const reportIsWaiting = useLocalPlaybackState(state => state.reportIsWaiting);
  const reportIsErrored = useLocalPlaybackState(state => state.reportIsErrored);

  const {
    load,
    unload,
    play,
    pause,
    stop,
    duration,
    buffered,
    seek,
    isPlaying: audioPlayerIsPlaying,
    isReady: audioPlayerIsReady,
    setVolume: setAudioPlayerVolume,
    getPosition: getAudioPlayerPosition,
    isWaiting,
    isErrored,
  } = useHtml5Player({ next });

  /**
   * The effects are ordered.
   * Do not change the order of these unless you know what you're doing!
   */
  const currentSongId = nowPlayingSong?.songId;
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

  useEffect(() => {
    if (audioPlayerIsReady) {
      console.log('[Effect 7] Buffered reported: ', buffered);
      reportBuffered(buffered);
    }
  }, [buffered, reportBuffered, audioPlayerIsReady]);

  useEffect(() => {
    if (audioPlayerIsReady) {
      console.log('[Effect 8] Is waiting reported: ', isWaiting);
      reportIsWaiting(isWaiting);
    }
  }, [isWaiting, reportIsWaiting, audioPlayerIsReady]);

  useEffect(() => {
    if (audioPlayerIsReady) {
      console.log('[Effect 9] Is errored reported: ', isErrored);
      reportIsErrored(isErrored);
    }
  }, [isErrored, reportIsErrored, audioPlayerIsReady]);

  return <></>;
}
