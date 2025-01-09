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
    seek,
    isPlaying: audioPlayerIsPlaying,
    isReady: audioPlayerIsReady,
    setVolume: setAudioPlayerVolume,
    getPosition: getAudioPlayerPosition,
  } = useHtml5Player({ next, reportDuration, reportBuffered, reportIsWaiting, reportIsErrored });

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
    if (audioPlayerIsReady && audioPlayerIsPlaying) {
      console.log('[Effect 5] Starting elapsed time reporting');
      reportElapsed(getAudioPlayerPosition());
      const timer = setInterval(() => {
        const position = getAudioPlayerPosition();
        console.log('[Effect 5] Elapsed time reported: ', position);
        reportElapsed(position);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [getAudioPlayerPosition, reportElapsed, audioPlayerIsReady, audioPlayerIsPlaying]);

  return <></>;
}
