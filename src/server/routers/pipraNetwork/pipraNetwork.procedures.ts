import type { SubscriptionProcedure } from '@trpc/server/unstable-core-do-not-import';
import type {
  EventTopic,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import type { EventData } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import { z } from 'zod';
import { SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import {
  getActiveClientsByUser,
  onClientConnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import {
  subscribe,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import { deleteState, getState, ServerPlaybackStateSchema, setState } from '~pipra/server/lib/pipraNetwork/state';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { type ClientId, isUuid } from '~pipra/types/branded';

export const PipraClientSignatureSchema = z.object({
  clientId: z.custom<ClientId>(isUuid),
  clientName: z.string(),
});

export function mkEventChannelProcedure<T extends EventTopic>(
  topic: T,
): SubscriptionProcedure<{
    input: void
    output: AsyncIterable<EventData[T], void, unknown>
  }> {
  return protectedProcedure
    .subscription(async function* (opts) {
      const clientId = opts.ctx.clientId;
      if (!clientId) {
        throw new Error('ClientID not found in request context');
      }
      yield * subscribe(clientId, topic, opts.signal);
    }) as SubscriptionProcedure<{
    input: void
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

export const getActiveClientProcedure = protectedProcedure
  .output(z.array(PipraClientSignatureSchema))
  .query((opts) => {
    return getActiveClientsByUser(opts.ctx.session.user.id);
  });

export const getStateProcedure = protectedProcedure
  .output(SerializablePlaybackStateSchema.nullable())
  .query((opts) => {
    return getState(opts.ctx.session.user.id)?.state ?? null;
  });

export const setStateProcedure = protectedProcedure
  .input(ServerPlaybackStateSchema)
  .mutation(({ input: state, ctx }) => {
    setState(ctx.clientId, ctx.session.user.id, state);
  });

export const deleteStateProcedure = protectedProcedure
  .mutation(({ ctx }) => {
    deleteState(ctx.session.user.id);
  });
