import type { ClientId, EventId, SongId } from '~pipra/types/branded';
import { z } from 'zod';
import { SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import { isUuid } from '~pipra/types/branded';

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
    state: SerializablePlaybackStateSchema,
  }),
  z.object({
    type: z.literal('invalidatePlaybackState'),
  }),
]);

export const generalEventSchema = z.object({
  id: z.custom<EventId>(isUuid),
  fromClient: z.custom<ClientId>(isUuid).optional(),
  payload: generalEventPayloadSchema,
});

export type GeneralEvent = z.infer<typeof generalEventSchema>;
export type GeneralEventPayload = z.infer<typeof generalEventPayloadSchema>;

interface SyncProgressEvent {
  current: number
  total: number
}

export interface EventData {
  general: GeneralEvent
  syncProgress: SyncProgressEvent
}
