import type { PipraMutablePlaybackState } from '~pipra/lib/zustandStores/playbackState';
import type { ClientId, SongId } from '~pipra/types/branded';
import EventEmitter, { on } from 'node:events';
import { isNil } from 'lodash-es';

const clientEventEmitters = new Map<ClientId, EventEmitter>();

export type EventTopic = 'general' | 'syncProgress';

export interface EventData {
  general: {
    type: 'ping'
  } | {
    type: 'playOnClient'
    songId: SongId
    seekTo?: number
  } | {
    type: 'overrideClientPlaybackState'
    state: PipraMutablePlaybackState
  }
  syncProgress: unknown
}

function getEventEmitter(clientId: ClientId): EventEmitter {
  let maybeEventEmitter = clientEventEmitters.get(clientId);
  if (isNil(maybeEventEmitter)) {
    maybeEventEmitter = new EventEmitter();
    clientEventEmitters.set(clientId, maybeEventEmitter);
  }
  return maybeEventEmitter;
}

export function sendEvent<T extends EventTopic>(
  clientId: ClientId,
  topic: T,
  data: EventData[T],
) {
  const eventEmitter = getEventEmitter(clientId);
  eventEmitter.emit(topic, data);
}

export function broadcastEvent(
  topic: EventTopic,
  data: EventData[typeof topic],
) {
  for (const emitter of clientEventEmitters.values()) {
    emitter.emit(topic, data);
  }
}

export function subscribe(
  clientId: ClientId,
  topic: EventTopic,
  abortSignal?: AbortSignal,
): AsyncIterable<EventData[typeof topic]> {
  const eventEmitter = getEventEmitter(clientId);
  return on(eventEmitter, topic, { signal: abortSignal });
}

export function closeEventChannel(clientId: ClientId) {
  clientEventEmitters.delete(clientId);
}
