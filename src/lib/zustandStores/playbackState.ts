import type { SongId, Uuid } from '~pipra/types/branded';
import shuffle from 'lodash-es/shuffle';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { isUuid } from '~pipra/types/branded';

const NowPlayingStateSchema = z.object({
  playState: z.enum(['playing', 'paused', 'stopped']),
  queue: z.array(z.object({
    songId: z.custom<SongId>(isUuid),
    renderKey: z.custom<Uuid>(isUuid),
  })),
  queueIndex: z.number(),
  repeat: z.enum(['none', 'all', 'one']),
});

export type NowPlayingState = z.infer<typeof NowPlayingStateSchema>;

const AudioProgressStateSchema = z.object({
  elapsed: z.number(),
  duration: z.number(),
  seekTo: z.number().optional(),
});

export type AudioProgressState = z.infer<typeof AudioProgressStateSchema>;

const VolumeStateSchema = z.object({
  volume: z.number().min(0).max(1),
});

export type VolumeState = z.infer<typeof VolumeStateSchema>;

export const PlaybackStateSchema = NowPlayingStateSchema.and(AudioProgressStateSchema).and(VolumeStateSchema);

export type PlaybackState = z.infer<typeof PlaybackStateSchema>;

export interface PlayControlActions {
  play: () => void
  pause: () => void
  stop: () => void
  togglePlayPause: () => void
  seek: (seekTo: number) => void
  next: () => void
  prev: () => void
  toggleRepeat: () => void
  shuffleQueue: () => void
}

export interface QueueActions {
  jump: (index: number) => void
  moveInQueue: (from: number, to: number) => void
  replaceQueue: (newQueue: SongId[], resetIndex?: number) => void
  replaceCurrentSong: (songId: SongId) => void
  append: (songId: SongId) => void
  remove: (index: number) => void
}

export interface VolumeActions {
  setVolume: (volume: number) => void
}

export interface InternalActions {
  detachElapsed: () => void
  reportDuration: (duration: number) => void
  reportElapsed: (elapsed: number) => void
  reportSeekFullfilled: () => void
  setNewState: (newState: PlaybackState) => void
}

export type PlaybackActions = PlayControlActions & QueueActions & VolumeActions;

export type PlaybackStateStore = PlaybackState & PlaybackActions & InternalActions;

export const useLocalPlaybackStateStore = create<PlaybackStateStore>()(
  persist(
    immer(
      (set, get) => ({
        queue: [],
        queueIndex: 0,
        volume: 0.5,
        repeat: 'none',
        playState: 'stopped',
        duration: 0,
        /**
         * 'elapsed' is the position reported periodically by the audio engine (readonly)
         * By setting 'seekTo', we tell the audio engine to seek to that position
         * After the seek is complete, the effect will report that the seek is fullfilled
         * and set 'seekTo' to undefined.
         */
        elapsed: 0,
        seekTo: undefined,
        /**
         * On app load/state override, we have only the 'elapsed' state
         * (from last session or remote provided session state)
         * So after loading the song, we need to point the audio engine
         * to where it should begin playing from
         */
        detachElapsed: () => set((state) => {
          state.seekTo = state.elapsed;
        }),
        play: () => set((state) => {
          if (state.queue.length === 0) {
            return;
          }
          state.playState = 'playing';
        }),
        pause: () => set((state) => {
          if (state.playState === 'playing') {
            state.playState = 'paused';
          }
        }),
        stop: () => set((nextState) => {
          nextState.playState = 'stopped';
          nextState.elapsed = 0;
          nextState.seekTo = undefined;
        }),
        togglePlayPause: () => {
          const playback = get();
          if (playback.playState === 'playing') {
            playback.pause();
          }
          else {
            playback.play();
          }
        },
        next: () => {
          const playback = get();
          if (playback.repeat === 'one') {
            playback.seek(0);
          }
          else if (playback.queueIndex + 1 < playback.queue.length || playback.repeat === 'all') {
            set((nextState) => {
              nextState.queueIndex = (nextState.queueIndex + 1) % nextState.queue.length;
              nextState.elapsed = 0;
              nextState.seekTo = 0;
            });
            playback.play();
          }
          else {
            playback.stop();
          }
        },
        prev: () => {
          const playback = get();
          set((nextState) => {
            nextState.queueIndex = nextState.queueIndex - 1;
            nextState.elapsed = 0;
            nextState.seekTo = 0;
          });
          playback.play();
        },
        seek: (seekTo: number) => set((nextState) => {
          nextState.seekTo = seekTo;
          nextState.elapsed = seekTo;
        }),
        jump: (index: number) => set((nextState) => {
          nextState.queueIndex = index;
          nextState.elapsed = 0;
          nextState.seekTo = 0;
        }),
        moveInQueue: (from: number, to: number) => set((nextState) => {
          if (from <= nextState.queueIndex || to <= nextState.queueIndex) {
            // Don't move the current song and the songs before it (history)
            return;
          }
          nextState.queue.splice(to, 0, nextState.queue.splice(from, 1)[0]);
        }),
        replaceQueue: (newQueue: SongId[], resetIndex?: number) => set((nextState) => {
          nextState.queue = newQueue.map(songId => ({ songId, renderKey: uuidv4() as Uuid }));
          if (resetIndex)
            nextState.queueIndex = resetIndex;
        }),
        replaceCurrentSong: (id: SongId) => {
          const playback = get();
          set((nextState) => {
            nextState.queue[nextState.queueIndex] = {
              songId: id,
              renderKey: uuidv4() as Uuid,
            };
            nextState.elapsed = 0;
            nextState.seekTo = 0;
          });
          playback.play();
        },
        append: (id: SongId) => set((nextState) => {
          nextState.queue.push({
            songId: id,
            renderKey: uuidv4() as Uuid,
          });
        }),
        remove: (index: number) => {
          const state = get();
          set((newState) => {
            newState.queue.splice(index, 1);

            // Adjust queueIndex after removal
            if (index < state.queueIndex) {
              newState.queueIndex = state.queueIndex - 1;
            }
            else if (index === state.queueIndex) {
              // When deleting the current playing song, reset elapsed to 0
              newState.elapsed = 0;
              newState.seekTo = undefined;
              if (index >= newState.queue.length) {
                // If we removed the last item and it was playing, move to the new last item
                newState.queueIndex = Math.max(0, newState.queue.length - 1);
              }
            }
            // If index > queueIndex, no adjustment needed
          });
          if (state.queue.length === 1) {
            state.stop();
          }
        },
        setVolume: (volume: number) => set((nextState) => {
          nextState.volume = volume;
        }),
        toggleRepeat: () => set((nextState) => {
          nextState.repeat
            = nextState.repeat === 'none'
              ? 'all'
              : nextState.repeat === 'all'
                ? 'one'
                : 'none';
        }),
        shuffleQueue: () => set((nextState) => {
          const remainingQueue = nextState.queue.slice(nextState.queueIndex + 1);
          const shuffledRemaining = shuffle(remainingQueue);
          nextState.queue = [
            ...nextState.queue.slice(0, nextState.queueIndex + 1),
            ...shuffledRemaining,
          ];
          toast.success('Queue shuffled!');
        }),
        reportDuration: (duration: number) => set((nextState) => {
          nextState.duration = duration;
        }),
        reportElapsed: (elapsed: number) => set((nextState) => {
          nextState.elapsed = elapsed;
        }),
        reportSeekFullfilled: () => set((nextState) => {
          nextState.seekTo = undefined;
        }),
        /**
         * FIXME: Known upstream (howler.js) bug:
         * When using the html5 player, if we seek and then pause immediately,
         * it will cause the html5 audio element to drift out of sync with the howler instance.
         * The WebAudio API does not have this issue, but sadly it does not support audio streaming.
         *
         * DO TAKE CARE when loading a new state:
         * If the player is currently playing and we put in a state that is paused,
         * the player will be BROKEN.
         */
        setNewState: (newState: PlaybackState) => {
          const state = get();
          if (state.playState === 'playing' && newState.playState === 'paused') {
            state.pause();
          }
          // assign state later
          setTimeout(() => {
            set((nextState) => {
              Object.assign(nextState, newState);
            });
            state.detachElapsed();
          });
        },
      }),
    ),
    {
      name: 'pipra-playback',
      onRehydrateStorage: (state) => {
        return () => {
          /**
           * On state load:
           * - If we have a persisted state, move "elapsed" to "seekTo"
           *   So the player can automatically resume from where it left off
           * - If The state loaded is 'playing', set it to paused
           */
          state.detachElapsed();
          state.pause();
        };
      },
    },
  ),
);
