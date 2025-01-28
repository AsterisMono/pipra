import type { EventData } from '~pipra/server/lib/pipraNetwork/event/event.schema';
import type { ClientId } from '~pipra/types/branded';
import EventEmitter, { on } from 'node:events';
import { isNil } from 'lodash-es';

const clientEventEmitters = new Map<ClientId, EventEmitter>();

export type EventTopic = 'general' | 'syncProgress';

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

export function subscribe<T extends EventTopic>(
  clientId: ClientId,
  topic: T,
  abortSignal?: AbortSignal,
): AsyncIterable<EventData[T]> {
  const eventEmitter = getEventEmitter(clientId);
  return (async function* () {
    for await (const event of on(eventEmitter, topic, { signal: abortSignal })) {
      yield event[0];
    }
  }());
}

export function closeEventChannel(clientId: ClientId) {
  clientEventEmitters.delete(clientId);
}
