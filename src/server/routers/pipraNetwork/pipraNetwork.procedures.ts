import type { SubscriptionProcedure } from '@trpc/server/unstable-core-do-not-import';
import type {
  EventTopic,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import type { EventData } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import { z } from 'zod';
import { PipraClientSignatureSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import {
  getActiveClientsByUser
} from '~pipra/server/lib/pipraNetwork/clientManager';
import {
  subscribe,
} from '~pipra/server/lib/pipraNetwork/eventChannel';
import { deleteServerPlaybackState, getServerPlaybackState, ServerPlaybackStateSchema, setServerPlaybackState } from '~pipra/server/lib/pipraNetwork/state';
import { protectedProcedure } from '~pipra/server/lib/trpc';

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

export const getActiveClientProcedure = protectedProcedure
  .output(z.array(PipraClientSignatureSchema))
  .query((opts) => {
    return getActiveClientsByUser(opts.ctx.session.user.id);
  });

export const getStateProcedure = protectedProcedure
  .output(ServerPlaybackStateSchema)
  .query((opts) => {
    return getServerPlaybackState(opts.ctx.session.user.id);
  });

export const setStateProcedure = protectedProcedure
  .input(ServerPlaybackStateSchema)
  .mutation(({ input: state, ctx }) => {
    setServerPlaybackState(ctx.session.user.id, state, ctx.clientId);
  });

export const deleteStateProcedure = protectedProcedure
  .mutation(({ ctx }) => {
    deleteServerPlaybackState(ctx.session.user.id);
  });
