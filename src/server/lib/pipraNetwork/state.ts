import type { SerializablePlaybackState } from '~pipra/lib/zustandStores/playbackState/schema';
import type { UserId } from '~pipra/types/branded';

const stateMap = new Map<UserId, SerializablePlaybackState>();

export function getState(userId: UserId) {
  return stateMap.get(userId);
}

export function setState(userId: UserId, state: SerializablePlaybackState) {
  stateMap.set(userId, state);
}

export function deleteState(userId: UserId) {
  stateMap.delete(userId);
}
