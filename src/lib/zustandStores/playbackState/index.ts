import type { PipraClientSignature, PlaybackStore, QueueObject } from '~pipra/lib/zustandStores/playbackState/schema';
import type { SongId, Uuid } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import shuffle from 'lodash-es/shuffle';
import { toast } from 'sonner';
import { v4 as uuidv4 } from 'uuid';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';
import { AudioEphemeralStateSchema, SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

let isAppStartupHydration = true;

export const usePipraPlaybackState = create<PlaybackStore>()(devtools(persist(immer((set, get) => ({
  leadingClient: null,
  queue: [],
  queueIndex: 0,
  volume: 0.5,
  repeat: 'none',
  playState: 'stopped',
  elapsed: 0,
  buffered: 0,
  isWaiting: false,
  isErrored: false,
  play: () => {
    const currentState = get();
    const sessionState = usePipraSessionState.getState();
    if (currentState.leadingClient === null) {
      currentState.setLeadingClient({
        clientId: sessionState.clientId!,
        clientName: sessionState.clientName,
      });
    }
    set((nextState) => {
      if (nextState.queue.length === 0) {
        toast.error('No songs in queue!');
        return;
      }
      nextState.playState = 'playing';
    });
  },
  pause: () => set((state) => {
    if (state.playState === 'playing') {
      state.playState = 'paused';
    }
  }),
  stop: () => set((nextState) => {
    nextState.playState = 'stopped';
    nextState.elapsed = 0;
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
    });
    playback.play();
  },
  seek: (seekTo: number) => set((nextState) => {
    nextState.elapsed = seekTo;
  }),
  jump: (index: number) => {
    const playback = get();
    set((nextState) => {
      nextState.queueIndex = index;
      nextState.elapsed = 0;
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
  moveManyInQueue: (from: number[], to: number) => set((nextState) => {
    const currentState = get();
    if (from.some(it => it <= currentState.queueIndex) || to <= currentState.queueIndex) {
      return;
    }
    const renderKeysToRemove = from.map(it => currentState.queue[it].renderKey);
    let nextQueue: (QueueObject | number)[] = [...currentState.queue];
    nextQueue.splice(to, 0, ...from);
    nextQueue = nextQueue.filter(it => typeof it === 'number' || !renderKeysToRemove.includes(it.renderKey));
    const finalQueue = nextQueue.map(it => typeof it === 'number' ? currentState.queue[it] : it);
    nextState.queue = finalQueue;
  }),
  replaceQueue: (newQueue: SongId[], resetIndex?: number) => {
    const state = get();
    set((nextState) => {
      nextState.queue = newQueue.map(songId => ({ songId, renderKey: uuidv4() as Uuid }));
      nextState.queueIndex = resetIndex ?? 0;
      nextState.elapsed = 0;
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
    });
    playback.play();
  },
  insertManyIntoQueue: (songIds: SongId[], index: number) => set((nextState) => {
    nextState.queue.splice(index, 0, ...songIds.map(id => ({
      songId: id,
      renderKey: uuidv4() as Uuid,
    })));
  }),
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
  removeMany: (indexes: number[]) => {
    const state = get();
    indexes.forEach(state.remove);
  },
  promote: (index: number) => {
    const state = get();
    if (index === state.queueIndex) {
      return;
    }
    state.moveInQueue(index, state.queueIndex + 1);
  },
  playNext: (songIds: SongId[]) => set((nextState) => {
    const currentIndex = nextState.queueIndex;
    const newSongs = songIds.map(id => ({
      songId: id,
      renderKey: uuidv4() as Uuid,
    }));
    nextState.queue.splice(currentIndex + 1, 0, ...newSongs);
  }),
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
  }),
  setLeadingClient: (client: PipraClientSignature) => set((nextState) => {
    nextState.leadingClient = client;
  }),
  reportElapsed: (elapsed: number) => set((nextState) => {
    nextState.elapsed = elapsed;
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
  getSerializableState: () => {
    const state = get();
    return SerializablePlaybackStateSchema.parse(state);
  },
  resetEphemeralState: () => set((nextState) => {
    Object.assign(nextState, AudioEphemeralStateSchema.parse({}));
  }),
})), {
  name: 'pipra-playback',
  partialize: state => SerializablePlaybackStateSchema.parse(state),
  onRehydrateStorage: () => (state) => {
    if (!state)
      return;
    if (isAppStartupHydration) {
      /**
       * If we don't have a leading client or we are the leading client when app is started,
       * pause the playback.
       *
       * TODO: this pause wont propagate across the network. Find a way to flush it
       */
      const thisClientId = usePipraSessionState.getState().clientId;
      if (state.playState === 'playing' && (isNil(state.leadingClient) || state.leadingClient.clientId === thisClientId)) {
        state.pause();
      }
      isAppStartupHydration = false;
    }
  },
})));
