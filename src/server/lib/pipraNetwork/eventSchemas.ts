import type { EventId, SongId } from '~pipra/types/branded';
import { z } from 'zod';
import { isUuid } from '~pipra/types/branded';

export const generalEventSchema = z.discriminatedUnion('type', [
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
    type: z.literal('invalidatePlaybackState'),
  }),
]);

export type GeneralEvent = z.infer<typeof generalEventSchema>;

interface SyncProgressEvent {
  current: number
  total: number
}

export interface EventData {
  general: GeneralEvent
  syncProgress: SyncProgressEvent
}
