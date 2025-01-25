import type { PersistStorage, StorageValue } from 'zustand/middleware';
import type { TrpcClient } from '~pipra/types/trpcClientTypes';
import { isEqual, isNil, throttle } from 'lodash-es';
import { ELAPSED_TIME_REGISTER_DELTA } from '~pipra/constants';
import { type SerializablePlaybackState, SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';

let lastState: SerializablePlaybackState | null = null;
let shouldWriteRemote: boolean = true;

/**
 * When animating elapsed time with a dummy player,
 * we don't want the fake elapsed state to trigger updates across the network.
 *
 * See: dummyPlayer.tsx
 */
export function withDontPersistToRemote(operation: () => void) {
  shouldWriteRemote = false;
  operation();
  shouldWriteRemote = true;
}

/**
 * 'Elapsed' may change once per second on the leading client.
 * We throttle these changes, and immediately flush if state other than elapsed changes.
 */
function needsImmediateFlush(lastState: SerializablePlaybackState | null, newState: SerializablePlaybackState) {
  if (isNil(lastState)) {
    return true;
  }

  const filter = (state: SerializablePlaybackState) => Object.entries(state).filter(([key]) => !['elapsed'].includes(key));
  const lastStateFiltered = filter(lastState);
  const newStateFiltered = filter(newState);

  /**
   * Exception: if the new elapsed time deviates too much from last state,
   * we know the user performed a seek, and thus we need to flush the update immediately.
   */
  const shouldFlushElapsed = Math.abs(newState.elapsed - lastState.elapsed) > ELAPSED_TIME_REGISTER_DELTA;
  return !isEqual(lastStateFiltered, newStateFiltered) || shouldFlushElapsed;
}
let lastFetched = new Date();

const writeItem = throttle(
  async (trpcClient: TrpcClient, value: StorageValue<SerializablePlaybackState>, timestamp: number) =>
    await trpcClient.pipraNetwork.setState.mutate({
      timestamp,
      state: value.state,
    }),
  10000,
);

export const createServerPersistedStorage: (trpcClient: TrpcClient) => PersistStorage<SerializablePlaybackState> = (trpcClient) => {
  const getItem = async (name: string) => {
    const cache = localStorage.getItem(name);

    const shouldFetch = !cache || new Date().getTime() - lastFetched.getTime() > 1000;
    if (shouldFetch) {
      lastFetched = new Date();
      const remoteState = await trpcClient.pipraNetwork.getState.query();
      localStorage.setItem(name, JSON.stringify(remoteState));
      return {
        state: remoteState ?? SerializablePlaybackStateSchema.parse({}),
        version: 0,
      };
    }
    else {
      return {
        state: JSON.parse(cache),
        // TODO: server-side migration
        version: 0,
      };
    }
  };

  const flush = writeItem.flush;

  return {
    getItem,
    setItem: (name: string, value: StorageValue<SerializablePlaybackState>) => {
      localStorage.setItem(name, JSON.stringify(value));
      if (!shouldWriteRemote) {
        return;
      }
      writeItem(trpcClient, value, new Date().getTime());
      if (needsImmediateFlush(lastState, value.state)) {
        flush();
      }
      lastState = value.state;
    },
    removeItem: async (_name: string): Promise<void> => {
      await trpcClient.pipraNetwork.deleteState.mutate();
    },
  };
};
