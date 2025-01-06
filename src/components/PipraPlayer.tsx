/* eslint-disable no-console */
import type { SongId } from '~pipra/types/branded'
import { isNil } from 'lodash-es'
import { useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useHowlerPlayer } from '~pipra/hooks/useHowlerPlayer'
import { usePipraPlayerNowPlaying } from '~pipra/hooks/usePipraPlayer'
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState'

// @refresh reset
export function PipraPlayer() {
  const { playState, volume, nowPlaying } = usePipraPlayerNowPlaying()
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
  } = useHowlerPlayer()
  const {
    reportDuration,
    reportElapsed,
    seekTo,
    reportSeekFullfilled,
  } = usePipraPlaybackState(useShallow(state => ({
    reportDuration: state.reportDuration,
    reportElapsed: state.reportElapsed,
    seekTo: state.seekTo,
    reportSeekFullfilled: state.reportSeekFullfilled,
  })))

  /**
   * The effects are ordered.
   * Do not change the order of these unless you know what you're doing!
   */
  useEffect(() => {
    if (nowPlaying) {
      console.log('[Effect 1] Loading song', nowPlaying)
      load(nowPlaying.id as SongId)
    }
    return unload
  }, [load, nowPlaying, unload])

  useEffect(() => {
    if (audioPlayerIsReady && !isNil(seekTo)) {
      console.log('[Effect 2] Seeked to: ', seekTo)
      seek(seekTo)
      reportSeekFullfilled()
    }
  }, [audioPlayerIsReady, seek, seekTo, reportSeekFullfilled])

  /**
   * The set-volume effect needs to fire before the player starts playing
   * or there will be a volume spike on play.
   */
  useEffect(() => {
    if (audioPlayerIsReady) {
      console.log('[Effect 3] Setting audio player volume to: ', volume)
      setAudioPlayerVolume(volume)
    }
  }, [audioPlayerIsReady, volume, setAudioPlayerVolume])

  useEffect(() => {
    if (audioPlayerIsReady) {
      if (playState === 'playing' && !audioPlayerIsPlaying) {
        console.log('[Effect 4] Playing')
        play()
      }
      else if (playState === 'paused' && audioPlayerIsPlaying) {
        console.log('[Effect 4] Pausing')
        pause()
      }
      else if (playState === 'stopped' && audioPlayerIsPlaying) {
        console.log('[Effect 4] Stopping')
        stop()
      }
    }
  }, [pause, play, stop, playState, audioPlayerIsReady, audioPlayerIsPlaying])

  useEffect(() => {
    if (audioPlayerIsReady && duration) {
      console.log('[Effect 5] Duration reported: ', duration)
      reportDuration(duration)
    }
  }, [duration, reportDuration, audioPlayerIsReady])

  useEffect(() => {
    if (audioPlayerIsReady && audioPlayerIsPlaying) {
      console.log('[Effect 6] Starting elapsed time reporting')
      reportElapsed(getAudioPlayerPosition())
      const timer = setInterval(() => {
        const position = getAudioPlayerPosition()
        console.log('[Effect 6] Elapsed time reported: ', position)
        reportElapsed(position)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [getAudioPlayerPosition, reportElapsed, audioPlayerIsReady, audioPlayerIsPlaying])

  return <></>
}
