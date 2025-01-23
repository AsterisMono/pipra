import type { PersistStorage, StorageValue } from 'zustand/middleware';
import type { TrpcClient } from '~pipra/types/trpcClientTypes';
import { isEqual, isNil, throttle } from 'lodash-es';
import { ELAPSED_TIME_REGISTER_DELTA } from '~pipra/constants';
import { type SerializablePlaybackState, SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';

let lastState: SerializablePlaybackState | null = null;
let shouldWriteRemote: boolean = true;

/**
 * When overriding local state / receiving state changes from remote server,
 * we don't want this state replacement to trigger another update across the network.
 */
export function withDontPersistToRemote(operation: () => void) {
  shouldWriteRemote = false;
  operation();
  shouldWriteRemote = true;
}

/**
 * Volume and elapsed may change very rapidly.
 * We throttle these state changes, and immediately flush if other state changes.
 */
function needsImmediateFlush(lastState: SerializablePlaybackState | null, newState: SerializablePlaybackState) {
  if (isNil(lastState)) {
    return true;
  }

  const filter = (state: SerializablePlaybackState) => Object.entries(state).filter(([key]) => !['elapsed'].includes(key));
  const lastStateFiltered = filter(lastState);
  const newStateFiltered = filter(newState);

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
      if (shouldWriteRemote) {
        writeItem(trpcClient, value, new Date().getTime());
        if (needsImmediateFlush(lastState, value.state)) {
          flush();
        }
      }
      lastState = value.state;
    },
    removeItem: async (_name: string): Promise<void> => {
      await trpcClient.pipraNetwork.deleteState.mutate();
    },
  };
};
