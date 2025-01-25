import { useEffect } from 'react';
import { ELAPSED_TIME_REGISTER_DELTA } from '~pipra/constants';
import { useHtml5Player } from '~pipra/hooks/useHtml5Player';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { nowPlayingSelector } from '~pipra/lib/zustandStores/playbackState/selectors';

export function PipraPlayer() {
  const playState = usePipraPlaybackState(state => state.playState);
  const elapsed = usePipraPlaybackState(state => state.elapsed);
  const reportElapsed = usePipraPlaybackState(state => state.reportElapsed);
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
  } = useHtml5Player({ next, reportBuffered, reportIsWaiting, reportIsErrored });

  /**
   * The effects are ordered.
   * Do not change the order of these unless you know what you're doing!
   */
  const currentSongId = nowPlayingSong?.songId;
  useEffect(() => {
    if (currentSongId) {
      load(currentSongId);
    }
    return unload;
  }, [load, unload, currentSongId]);

  useEffect(() => {
    if (audioPlayerIsReady && Math.abs(getAudioPlayerPosition() - elapsed) > ELAPSED_TIME_REGISTER_DELTA) {
      seek(elapsed);
    }
  }, [audioPlayerIsReady, seek, getAudioPlayerPosition, elapsed]);

  /**
   * The set-volume effect needs to fire before the player starts playing
   * or there will be a volume spike on play.
   */
  useEffect(() => {
    if (audioPlayerIsReady) {
      setAudioPlayerVolume(volume);
    }
  }, [audioPlayerIsReady, volume, setAudioPlayerVolume]);

  useEffect(() => {
    if (audioPlayerIsReady) {
      if (playState === 'playing' && !audioPlayerIsPlaying) {
        play();
      }
      else if (playState === 'paused' && audioPlayerIsPlaying) {
        pause();
      }
      else if (playState === 'stopped' && audioPlayerIsPlaying) {
        stop();
      }
    }
  }, [pause, play, stop, playState, audioPlayerIsReady, audioPlayerIsPlaying]);

  useEffect(() => {
    if (audioPlayerIsReady && audioPlayerIsPlaying) {
      reportElapsed(getAudioPlayerPosition());
      const timer = setInterval(() => {
        const position = getAudioPlayerPosition();
        reportElapsed(position);
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [getAudioPlayerPosition, reportElapsed, audioPlayerIsReady, audioPlayerIsPlaying]);

  return <></>;
}
