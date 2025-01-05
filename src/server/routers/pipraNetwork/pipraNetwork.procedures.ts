import type { SubscriptionProcedure } from '@trpc/server/unstable-core-do-not-import';
import type {
  EventData,
  EventTopic,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import type { ProtectedProcedureCtx } from '~pipra/server/lib/trpc';
import type { ClientId, SongId } from '~pipra/types/branded';
import { z } from 'zod';
import { PipraMutablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState';
import {
  onClientConnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import {
  sendEvent,
  subscribe,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import { protectedProcedure } from '~pipra/server/lib/trpc';

export const PipraClientSignatureSchema = z.object({
  clientId: z.string(),
  clientName: z.string(),
});
type PipraClientSignature = z.infer<typeof PipraClientSignatureSchema>;

export function mkEventChannelProcedure<T extends EventTopic>(
  topic: T,
  channelEventHandlers?: {
    onSubscribed?: (
      clientInfo: PipraClientSignature,
      ctx: ProtectedProcedureCtx
    ) => void
    onClosed?: (
      clientInfo: PipraClientSignature,
      ctx: ProtectedProcedureCtx
    ) => void
  },
): SubscriptionProcedure<{
    input: PipraClientSignature
    output: AsyncIterable<EventData[T], void, unknown>
  }> {
  return protectedProcedure
    .input(PipraClientSignatureSchema)
    .subscription(async function* (opts) {
      const clientId = opts.input.clientId as ClientId;
      try {
        channelEventHandlers?.onSubscribed?.(opts.input, opts.ctx);
        for await (const event of subscribe(clientId, topic, opts.signal)) {
          yield (event as [EventData[T]])[0];
        }
      }
      finally {
        channelEventHandlers?.onClosed?.(opts.input, opts.ctx);
      }
    }) as SubscriptionProcedure<{
    input: PipraClientSignature
    output: AsyncIterable<EventData[T], void, unknown>
  }>;
}

/**
 * On rare occasions (for example, in dev environment with React strict mode),
 * the client may disconnect and immediately reconnect.
 * With the reconnection event arriving earlier than the disconnection event,
 * the client entry will soon be removed from the pool despite the still open connection.
 *
 * We solve this problem by letting the client reassure its connection X-1 seconds after connected
 * where X is the disconnection grace period.
 */
export const ensureConnection = protectedProcedure
  .input(PipraClientSignatureSchema)
  .mutation(({ input: { clientId, clientName }, ctx }) => {
    onClientConnect({
      clientId: clientId as ClientId,
      clientName,
      userId: ctx.session.user.id,
    });
  });

export const playOnClient = protectedProcedure
  .input(z.object({
    songId: z.string(),
    clientId: z.string(),
  }))
  .mutation(({ input: { songId, clientId } }) => {
    sendEvent(clientId as ClientId, 'general', { type: 'playOnClient', songId: songId as SongId });
  });

export const overrideClientPlaybackState = protectedProcedure
  .input(z.object({
    clientId: z.string(),
    state: PipraMutablePlaybackStateSchema,
  }))
  .mutation(({ input: { clientId, state } }) => {
    sendEvent(clientId as ClientId, 'general', { type: 'overrideClientPlaybackState', state });
  });
