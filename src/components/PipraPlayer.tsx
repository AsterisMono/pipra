/* eslint-disable no-console */
import type { SongId } from '~pipra/types/branded'
import { isNil } from 'lodash-es'
import { useCallback, useEffect } from 'react'
import { useGlobalAudioPlayer } from 'react-use-audio-player'
import { useShallow } from 'zustand/react/shallow'
import { useHowlerPlayerAudioPos } from '~pipra/components/useHowlerPlayerAudioPos'
import { usePipraPlayerNowPlaying, usePipraPlayerPlaybackControls } from '~pipra/hooks/usePipraPlayer'
import { usePipraPlaybackState } from '~pipra/lib/zustandStores'

function getSongSource(songId: SongId) {
  return `/api/stream/${songId}`
}

export function PipraPlayer() {
  const { playState, volume, nowPlaying } = usePipraPlayerNowPlaying()
  const { next } = usePipraPlayerPlaybackControls()
  const {
    load,
    play,
    pause,
    stop,
    duration,
    seek,
    playing: audioPlayerIsPlaying,
    isReady: audioPlayerIsReady,
    setVolume: setAudioPlayerVolume,
  } = useGlobalAudioPlayer()
  const { pos, updatePosNow } = useHowlerPlayerAudioPos()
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

  const loadSong = useCallback((songId: SongId) =>
    load(
      getSongSource(songId),
      {
        format: 'mp3',
        html5: true,
        onend: next,
      },
    ), [load, next])

  useEffect(() => {
    if (nowPlaying) {
      console.log('[Effect 1] Loading song', nowPlaying)
      loadSong(nowPlaying.id as SongId)
    }
  }, [loadSong, nowPlaying])

  useEffect(() => {
    if (audioPlayerIsReady && !isNil(seekTo)) {
      console.log('[Effect 2] Seeked to: ', seekTo)
      seek(seekTo)
      reportSeekFullfilled()
    }
  }, [audioPlayerIsReady, seek, seekTo, reportSeekFullfilled])

  useEffect(() => {
    if (audioPlayerIsReady) {
      updatePosNow()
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
  }, [pause, play, stop, playState, updatePosNow, audioPlayerIsReady, audioPlayerIsPlaying])

  useEffect(() => {
    if (audioPlayerIsReady && duration) {
      console.log('[Effect 4] Duration reported: ', duration)
      reportDuration(duration)
    }
  }, [duration, reportDuration, audioPlayerIsReady])

  useEffect(() => {
    if (audioPlayerIsPlaying && pos) {
      console.log('[Effect 5] Elapsed time reported: ', pos)
      reportElapsed(pos)
    }
  }, [pos, reportElapsed, audioPlayerIsPlaying])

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
