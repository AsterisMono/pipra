import type { PlaybackStore } from '~pipra/lib/zustandStores/playbackState/schema';
import type { ClientId } from '~pipra/types/branded';
import { useContext } from 'react';
import { useStore } from 'zustand';
import { PlaybackStoreContext, storeMap } from '~pipra/lib/zustandStores/playbackState';

export function usePlaybackState<T>(selector: (state: PlaybackStore) => T) {
  const store = useContext(PlaybackStoreContext);
  if (!store) {
    throw new Error('No playback store found');
  }
  return useStore(store, selector);
}

export function useLocalPlaybackState<T>(selector: (state: PlaybackStore) => T) {
  const store = storeMap.get('local');
  if (!store) {
    throw new Error('No local playback store found');
  }
  return useStore(store, selector);
}

export function getPlaybackStore(clientId: ClientId) {
  return storeMap.get(clientId);
}

export function getLocalPlaybackStore() {
  const store = storeMap.get('local');
  if (!store) {
    throw new Error('No local playback store found');
  }
  return store;
}
