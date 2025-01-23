/* eslint-disable no-console */
import { isNil } from 'lodash-es';
import { useEffect } from 'react';
import { useHtml5Player } from '~pipra/hooks/useHtml5Player';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { nowPlayingSelector } from '~pipra/lib/zustandStores/playbackState/selectors';

export function PipraPlayer() {
  const playState = usePipraPlaybackState(state => state.playState);
  const reportDuration = usePipraPlaybackState(state => state.reportDuration);
  const reportElapsed = usePipraPlaybackState(state => state.reportElapsed);
  const seekTo = usePipraPlaybackState(state => state.seekTo);
  const reportSeekFullfilled = usePipraPlaybackState(state => state.reportSeekFullfilled);
  const volume = usePipraPlaybackState(state => state.volume);
  const nowPlayingSong = usePipraPlaybackState(nowPlayingSelector);
  const next = usePipraPlaybackState(state => state.next);
  const reportBuffered = usePipraPlaybackState(state => state.reportBuffered);
  const reportIsWaiting = usePipraPlaybackState(state => state.reportIsWaiting);
  const reportIsErrored = usePipraPlaybackState(state => state.reportIsErrored);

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
