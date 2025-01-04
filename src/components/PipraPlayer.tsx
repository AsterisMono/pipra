/* eslint-disable no-console */
import type { SongId } from '~pipra/types/branded'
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
  const { load, play, pause, stop, duration, seek, volume: audioPlayerVolume, setVolume: setAudioPlayerVolume } = useGlobalAudioPlayer()
  const { pos, updatePosNow } = useHowlerPlayerAudioPos()
  const { reportDuration, reportElapsed, seekTo } = usePipraPlaybackState(useShallow(state => ({
    reportDuration: state.reportDuration,
    reportElapsed: state.reportElapsed,
    seekTo: state.seekTo,
  })))

  const loadSong = useCallback((songId: SongId, autoplay = true) =>
    load(
      getSongSource(songId),
      {
        format: 'mp3',
        html5: true,
        autoplay,
        onend: next,
      },
    ), [load, next])

  useEffect(() => {
    if (nowPlaying) {
      console.log('Song loaded', nowPlaying)
      loadSong(nowPlaying.id as SongId)
    }
  }, [loadSong, nowPlaying])

  useEffect(() => {
    updatePosNow()
    if (playState === 'playing') {
      play()
    }
    else if (playState === 'paused') {
      pause()
    }
    else if (playState === 'stopped') {
      stop()
    }
  }, [pause, play, stop, playState, updatePosNow])

  useEffect(() => {
    if (duration) {
      console.log('Duration reported: ', duration)
      reportDuration(duration)
    }
  }, [duration, reportDuration])

  useEffect(() => {
    if (pos) {
      console.log('Elapsed time reported: ', pos)
      reportElapsed(pos)
    }
  }, [pos, reportElapsed])

  useEffect(() => {
    console.log('Seeking to: ', seekTo)
    seek(seekTo)
  }, [seek, seekTo])

  useEffect(() => {
    if (audioPlayerVolume !== volume) {
      console.log('Setting audio player volume to: ', volume)
      setAudioPlayerVolume(volume)
    }
  }, [volume, audioPlayerVolume, setAudioPlayerVolume])

  return <></>
}
