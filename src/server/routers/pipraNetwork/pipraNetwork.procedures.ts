import type { SubscriptionProcedure } from '@trpc/server/unstable-core-do-not-import';
import type {
  EventTopic,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import type { EventData } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import type { ProtectedProcedureCtx } from '~pipra/server/lib/trpc';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import {
  getActiveClientsByUser,
  onClientConnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import {
  sendEvent,
  subscribe,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import { generalEventPayloadSchema } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { type ClientId, type EventId, isUuid } from '~pipra/types/branded';

export const PipraClientSignatureSchema = z.object({
  clientId: z.custom<ClientId>(isUuid),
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
      const clientId = opts.input.clientId;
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
      clientId,
      clientName,
      userId: ctx.session.user.id,
    });
  });

export const sendMessageToClient = protectedProcedure
  .input(z.object({
    toClientId: z.custom<ClientId>(isUuid),
    payload: generalEventPayloadSchema,
  }))
  .output(z.object({
    sentEventId: z.custom<EventId>(isUuid),
  }))
  .mutation(({ input: { toClientId, payload }, ctx: { client } }) => {
    const sentEventId = uuidv4() as EventId;
    sendEvent(toClientId, 'general', {
      id: sentEventId,
      fromClient: client?.clientId,
      payload,
    });
    return { sentEventId };
  });

export const getActiveClientProcedure = protectedProcedure
  .output(z.array(PipraClientSignatureSchema))
  .query((opts) => {
    return getActiveClientsByUser(opts.ctx.session.user.id);
  });
