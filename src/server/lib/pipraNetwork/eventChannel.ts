import type { PipraMutablePlaybackState } from '~pipra/lib/zustandStores/playbackState';
import EventEmitter, { on } from 'node:events';
import { isNil } from 'lodash-es';
import { z } from 'zod';
import { type ClientId, type EventId, isUuid, type SongId } from '~pipra/types/branded';

const clientEventEmitters = new Map<ClientId, EventEmitter>();

export type EventTopic = 'general' | 'syncProgress';

export const generalEventPayloadSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('ping'),
  }),
  z.object({
    type: z.literal('ack'),
    ackEventId: z.custom<EventId>(isUuid),
  }),
  z.object({
    type: z.literal('playOnClient'),
    songId: z.custom<SongId>(isUuid),
    seekTo: z.number().optional(),
  }),
  z.object({
    type: z.literal('overrideClientPlaybackState'),
    state: z.custom<PipraMutablePlaybackState>(),
  }),
]);

export const generalEventSchema = z.object({
  id: z.custom<EventId>(isUuid),
  fromClient: z.custom<ClientId>(isUuid).optional(),
  payload: generalEventPayloadSchema,
});

export interface EventData {
  general: z.infer<typeof generalEventSchema>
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
