import type { SubscriptionProcedure } from '@trpc/server/unstable-core-do-not-import';
import type { EventTopic } from '~pipra/server/lib/pipraNetwork/eventChannel/eventChannel.schema';
import type { EventData } from '~pipra/server/lib/pipraNetwork/eventChannel/eventChannel.schema';
import { z } from 'zod';
import { PipraClientSignatureSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import {
  getActiveClientsByUser,
  onClientConnect,
  onClientDisconnect,
} from '~pipra/server/lib/pipraNetwork/clientManager.service';
import {
  subscribe,
} from '~pipra/server/lib/pipraNetwork/eventChannel/eventChannel.service';
import { deleteServerPlaybackState, getServerPlaybackState, ServerPlaybackStateSchema, setServerPlaybackState } from '~pipra/server/lib/pipraNetwork/state.service';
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

export const onGeneralEventProcedure = protectedProcedure
  .input(PipraClientSignatureSchema)
  .subscription(async function* (opts) {
    const clientId = opts.ctx.clientId;
    const userId = opts.ctx.session.user.id;
    if (!clientId) {
      throw new Error('ClientID not found in request context');
    }
    try {
      onClientConnect({
        clientId,
        clientName: opts.input.clientName,
        userId,
      });
      yield * subscribe(clientId, 'general', opts.signal);
    }
    finally {
      onClientDisconnect(userId, clientId);
    }
  });

export const getMyActiveClientsProcedure = protectedProcedure
  .output(z.array(PipraClientSignatureSchema))
  .query((opts) => {
    return getActiveClientsByUser(opts.ctx.session.user.id);
  });

export const getServerPlaybackStateProcedure = protectedProcedure
  .output(ServerPlaybackStateSchema)
  .query((opts) => {
    return getServerPlaybackState(opts.ctx.session.user.id);
  });

export const setServerPlaybackStateProcedure = protectedProcedure
  .input(ServerPlaybackStateSchema)
  .mutation(({ input: state, ctx }) => {
    setServerPlaybackState(ctx.session.user.id, state, ctx.clientId);
  });

export const deleteServerPlaybackStateProcedure = protectedProcedure
  .mutation(({ ctx }) => {
    deleteServerPlaybackState(ctx.session.user.id);
  });
