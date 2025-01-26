import type { PersistStorage, StorageValue } from 'zustand/middleware';
import type { TrpcClient } from '~pipra/types/trpcClientTypes';
import { diff } from 'deep-object-diff';
import { isEqual, isNil, omit } from 'lodash-es';
import { ELAPSED_TIME_REGISTER_DELTA, REMOTE_PLAYBACK_STATE_RW_THROTTLE_MS } from '~pipra/constants';
import { type SerializablePlaybackState, SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';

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

let lastFetched = new Date(0);
let lastWritten = new Date(0);

async function writeRemote(trpcClient: TrpcClient, state: SerializablePlaybackState) {
  if (!shouldWriteRemote)
    return;
  const result = await trpcClient.pipraNetwork.setServerPlaybackState.mutate({
    timestamp: new Date().getTime(),
    state,
    version: 0,
  });
  lastWritten = new Date();
  return result;
}

const localStorageCache = {
  set: (name: string, value: StorageValue<SerializablePlaybackState>) =>
    localStorage.setItem(name, JSON.stringify(value)),
  get: (name: string): StorageValue<SerializablePlaybackState> | null => {
    const json = localStorage.getItem(name);
    return json ? JSON.parse(json) : null;
  },
};

function timeDiff(against: Date) {
  return new Date().getTime() - against.getTime();
}

export const createServerPersistedStorage: (trpcClient: TrpcClient) => PersistStorage<SerializablePlaybackState> = (trpcClient) => {
  const getItem = async (name: string) => {
    const cache = localStorageCache.get(name);

    const shouldFetch = !cache || timeDiff(lastFetched) > REMOTE_PLAYBACK_STATE_RW_THROTTLE_MS;
    if (shouldFetch) {
      lastFetched = new Date();
      const remoteState = await trpcClient.pipraNetwork.getServerPlaybackState.query() ?? {
        state: SerializablePlaybackStateSchema.parse({}),
        version: 0,
      };
      localStorageCache.set(name, remoteState);
      return remoteState;
    }
    else {
      return cache;
    }
  };

  const setItem = async (name: string, value: StorageValue<SerializablePlaybackState>) => {
    const prevCache = localStorageCache.get(name);
    localStorageCache.set(name, value);
    if (isNil(prevCache)) {
      writeRemote(trpcClient, value.state);
      return;
    }

    const prevState = prevCache.state;
    const newState = value.state;
    const stateDiff = diff(prevState, newState) as Partial<SerializablePlaybackState>;
    const shouldWriteElapsed
      = (isEqual(Object.keys(stateDiff), ['elapsed'] as Array<keyof SerializablePlaybackState>) && timeDiff(lastWritten) > 10000)
      || Math.abs(newState.elapsed - prevState.elapsed) > ELAPSED_TIME_REGISTER_DELTA;
    const shouldWriteOtherState
        = Object.keys(omit(stateDiff, ['elapsed'])).length >= 1
        && timeDiff(lastWritten) > REMOTE_PLAYBACK_STATE_RW_THROTTLE_MS;
    if (shouldWriteElapsed || shouldWriteOtherState) {
      writeRemote(trpcClient, value.state);
    }
  };

  return {
    getItem,
    setItem,
    removeItem: async (_name: string): Promise<void> => {
      await trpcClient.pipraNetwork.deleteServerPlaybackState.mutate();
    },
  };
};
