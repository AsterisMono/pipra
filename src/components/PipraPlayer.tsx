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
    volume: audioPlayerVolume,
    setVolume: setAudioPlayerVolume,
  } = useGlobalAudioPlayer()
  const { pos, updatePosNow } = useHowlerPlayerAudioPos()
  const { reportDuration, reportElapsed, seekTo, reportSeekFullfilled } = usePipraPlaybackState(useShallow(state => ({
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
      console.log('Loading song', nowPlaying)
      loadSong(nowPlaying.id as SongId)
    }
  }, [loadSong, nowPlaying])

  useEffect(() => {
    if (audioPlayerIsReady && !isNil(seekTo)) {
      console.log('Seeking to: ', seekTo)
      seek(seekTo)
      reportSeekFullfilled()
    }
  }, [audioPlayerIsReady, seek, seekTo, reportSeekFullfilled])

  useEffect(() => {
    if (audioPlayerIsReady) {
      updatePosNow()
      if (playState === 'playing' && !audioPlayerIsPlaying) {
        play()
      }
      else if (playState === 'paused' && audioPlayerIsPlaying) {
        pause()
      }
      else if (playState === 'stopped' && audioPlayerIsPlaying) {
        stop()
      }
    }
  }, [pause, play, stop, playState, updatePosNow, audioPlayerIsReady, audioPlayerIsPlaying])

  useEffect(() => {
    if (audioPlayerIsReady && duration) {
      console.log('Duration reported: ', duration)
      reportDuration(duration)
    }
  }, [duration, reportDuration, audioPlayerIsReady])

  useEffect(() => {
    if (audioPlayerIsReady && pos) {
      console.log('Elapsed time reported: ', pos)
      reportElapsed(pos)
    }
  }, [pos, reportElapsed, audioPlayerIsReady])

  useEffect(() => {
    if (audioPlayerIsReady && audioPlayerVolume !== volume) {
      console.log('Setting audio player volume to: ', volume)
      setAudioPlayerVolume(volume)
    }
  }, [audioPlayerIsReady, audioPlayerVolume, volume, setAudioPlayerVolume])

  return <></>
}
