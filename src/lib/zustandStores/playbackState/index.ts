import type { StateCreator } from 'zustand';
import type { PlaybackStore, SerializablePlaybackState } from '~pipra/lib/zustandStores/playbackState/schema';
import type { ClientId, SongId, Uuid } from '~pipra/types/branded';
import shuffle from 'lodash-es/shuffle';
import { createContext } from 'react';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { createStore } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';

/**
 * Create store dynamically and store it in some context.
 *
 * https://tkdodo.eu/blog/zustand-and-react-context
 */
const playbackStateCreator: StateCreator<PlaybackStore, [], [['zustand/immer', never]]>
  = immer<PlaybackStore>((set, get) => ({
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
    buffered: 0,
    isWaiting: false,
    isErrored: false,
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
        toast.error('No songs in queue!');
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
    jump: (index: number) => {
      const playback = get();
      set((nextState) => {
        nextState.queueIndex = index;
        nextState.elapsed = 0;
        nextState.seekTo = 0;
      });
      playback.play();
    },
    clearUnplayed: () => set((nextState) => {
      nextState.queue = nextState.queue.slice(0, nextState.queueIndex + 1);
    }),
    moveInQueue: (from: number, to: number) => set((nextState) => {
      if (from <= nextState.queueIndex || to <= nextState.queueIndex) {
        // Don't move the current song and the songs before it (history)
        return;
      }
      nextState.queue.splice(to, 0, nextState.queue.splice(from, 1)[0]);
    }),
    replaceQueue: (newQueue: SongId[], resetIndex?: number) => {
      const state = get();
      set((nextState) => {
        nextState.queue = newQueue.map(songId => ({ songId, renderKey: uuidv4() as Uuid }));
        nextState.queueIndex = resetIndex ?? 0;
        nextState.elapsed = 0;
        nextState.seekTo = 0;
      });
      state.play();
    },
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
    appendMany: (songIds: SongId[]) => set((nextState) => {
      nextState.queue = nextState.queue.concat(songIds.map(id => ({
        songId: id,
        renderKey: uuidv4() as Uuid,
      })));
    }),
    remove: (index: number) => {
      const state = get();
      set((nextState) => {
        nextState.queue.splice(index, 1);
      });
      if (state.queueIndex === index) {
        /**
         * If we're removing the current playing song:
         * if we don't have more songs, move index to the prev song and stop
         */
        if (state.queueIndex === state.queue.length - 1) {
          set((nextState) => {
            nextState.queueIndex = Math.max(0, nextState.queueIndex - 1);
          });
          state.stop();
          /**
           * Or else we have more songs, we should play the next song
           * This is already taken care of because the index is not changed
           */
          // else { ... }
        }
      }
      else if (index < state.queueIndex) {
        set((nextState) => {
          nextState.queueIndex = nextState.queueIndex - 1;
        });
      }
    },
    promote: (index: number) => {
      const state = get();
      if (index === state.queueIndex) {
        return;
      }
      state.moveInQueue(index, state.queueIndex + 1);
    },
    playNext: (songId: SongId) => {
      const state = get();
      state.append(songId);
      // +1 because we've appended the song to the queue
      state.promote((state.queue.length - 1) + 1);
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
    reportBuffered: (buffered: number) => set((nextState) => {
      nextState.buffered = buffered;
    }),
    reportIsWaiting: (isWaiting: boolean) => set((nextState) => {
      nextState.isWaiting = isWaiting;
    }),
    reportIsErrored: (isErrored: boolean) => set((nextState) => {
      nextState.isErrored = isErrored;
    }),
    setNewState: (newState: SerializablePlaybackState) => {
      const result = SerializablePlaybackStateSchema.safeParse(newState);
      if (!result.success) {
        // TODO: Log error
        throw new Error('Invalid state');
      }
      const state = get();
      set((nextState) => {
        Object.assign(nextState, newState);
      });
      state.detachElapsed();
    },
    getSerializableState: () => {
      const state = get();
      return SerializablePlaybackStateSchema.parse(state);
    },
  }));

export function createPlaybackStore(isLocal: boolean) {
  return isLocal
    ? createStore(persist(playbackStateCreator, {
        name: 'pipra-playback',
        onRehydrateStorage: (state) => {
        /**
         * On state load:
         * - If we have a persisted state, move "elapsed" to "seekTo"
         *   So the player can automatically resume from where it left off
         * - If The state loaded is 'playing', set it to paused
         */
          return () => {
            state.detachElapsed();
            state.pause();
          };
        },
        partialize: state => SerializablePlaybackStateSchema.parse(state),
      }))
    : createStore(playbackStateCreator);
}

export const PlaybackStoreContext = createContext(createPlaybackStore(true));

export const storeMap = new Map<ClientId | 'local', ReturnType<typeof createPlaybackStore>>([
  ['local', createPlaybackStore(true)],
]);
