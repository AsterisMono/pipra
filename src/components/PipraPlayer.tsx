/* eslint-disable no-console */
import type { SongId } from '~pipra/types/branded'
import { isNil } from 'lodash-es'
import { useEffect } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useHowlerPlayer } from '~pipra/hooks/useHowlerPlayer'
import { usePipraPlayerNowPlaying } from '~pipra/hooks/usePipraPlayer'
import { usePipraPlaybackState } from '~pipra/lib/zustandStores'

export function PipraPlayer() {
  const { playState, volume, nowPlaying } = usePipraPlayerNowPlaying()
  const {
    load,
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

  useEffect(() => {
    if (nowPlaying) {
      console.log('[Effect 1] Loading song', nowPlaying)
      load(nowPlaying.id as SongId)
    }
  }, [load, nowPlaying])

  useEffect(() => {
    if (audioPlayerIsReady && !isNil(seekTo)) {
      console.log('[Effect 2] Seeked to: ', seekTo)
      seek(seekTo)
      reportSeekFullfilled()
    }
  }, [audioPlayerIsReady, seek, seekTo, reportSeekFullfilled])

  useEffect(() => {
    if (audioPlayerIsReady) {
      if (playState === 'playing' && !audioPlayerIsPlaying) {
        console.log('[Effect 3] Playing')
        play()
      }
      else if (playState === 'paused' && audioPlayerIsPlaying) {
        console.log('[Effect 3] Pausing')
        pause()
      }
      else if (playState === 'stopped' && audioPlayerIsPlaying) {
        console.log('[Effect 3] Stopping')
        stop()
      }
    }
  }, [pause, play, stop, playState, audioPlayerIsReady, audioPlayerIsPlaying])

  useEffect(() => {
    if (audioPlayerIsReady && duration) {
      console.log('[Effect 4] Duration reported: ', duration)
      reportDuration(duration)
    }
  }, [duration, reportDuration, audioPlayerIsReady])

  useEffect(() => {
    if (audioPlayerIsReady && audioPlayerIsPlaying) {
      console.log('[Effect 5] Starting elapsed time reporting')
      reportElapsed(getAudioPlayerPosition())
      const timer = setInterval(() => {
        const position = getAudioPlayerPosition()
        console.log('[Effect 5] Elapsed time reported: ', position)
        reportElapsed(position)
      }, 1000)
      return () => clearInterval(timer)
    }
  }, [getAudioPlayerPosition, reportElapsed, audioPlayerIsReady, audioPlayerIsPlaying])

  useEffect(() => {
    /**
     * Upstream bug: audioPlayerVolume is not updated when song changes
     * (the howler instance is destroyed and recreated)
     * So we need to set the volume whenever the player starts playing
     *
     * Once the upstream bug is fixed, this can be:
     * if (audioPlayerIsReady && audioPlayerVolume !== volume) {
     */
    if (audioPlayerIsPlaying) {
      console.log('[Effect 6] Setting audio player volume to: ', volume)
      setAudioPlayerVolume(volume)
    }
  }, [audioPlayerIsPlaying, volume, setAudioPlayerVolume])

  return <></>
}
