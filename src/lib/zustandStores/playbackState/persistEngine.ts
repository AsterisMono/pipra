import type { PersistStorage, StorageValue } from 'zustand/middleware';
import type { TrpcClient } from '~pipra/types/trpcClientTypes';
import { isEqual, isNil, throttle } from 'lodash-es';
import { type SerializablePlaybackState, SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';

let lastState: SerializablePlaybackState | null = null;

/**
 * Volume and elapsed may change very rapidly.
 * We throttle these state changes, and immediately flush if other state changes.
 */
function needsImmediateFlush(lastState: SerializablePlaybackState | null, newState: SerializablePlaybackState) {
  if (isNil(lastState)) {
    return true;
  }
  const filter = (state: SerializablePlaybackState) => Object.entries(state).filter(([key]) => !['volume', 'elapsed'].includes(key));
  const lastStateFiltered = filter(lastState);
  const newStateFiltered = filter(newState);
  return !isEqual(lastStateFiltered, newStateFiltered);
}

export const getServerPersistedStorage: (trpcClient: TrpcClient) => PersistStorage<SerializablePlaybackState> = (trpcClient) => {
  const getItem = async (_name: string) => {
    const state = await trpcClient.pipraNetwork.getState.query() ?? SerializablePlaybackStateSchema.parse({});
    return {
      state,
      // TODO: server-side migration
      version: 0,
    };
  };

  const writeItem = throttle(async (value: StorageValue<SerializablePlaybackState>) => {
    await trpcClient.pipraNetwork.setState.mutate(value.state);
  }, 10000);

  const flush = writeItem.flush;

  return {
    getItem,
    setItem: async (_name: string, value: StorageValue<SerializablePlaybackState>) => {
      const shouldFlush = needsImmediateFlush(lastState, value.state);
      await writeItem(value);
      if (shouldFlush) {
        flush();
      }
      lastState = value.state;
    },
    removeItem: async (_name: string): Promise<void> => {
      await trpcClient.pipraNetwork.deleteState.mutate();
    },
  };
};
