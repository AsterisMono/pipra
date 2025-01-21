import type { EventData } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import {
  onClientConnect,
  onClientDisconnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import { subscribe } from '~pipra/server/lib/pipraNetwork/eventChannel';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';
import {
  ensureConnection,
  getActiveClientProcedure,
  mkSimpleEventChannelProcedure,
  PipraClientSignatureSchema,
  sendMessageToClient,
} from '~pipra/server/routers/pipraNetwork/pipraNetwork.procedures';

export const pipraNetworkRouter = router({
  onGeneralEvent: protectedProcedure
    .input(PipraClientSignatureSchema)
    .subscription(async function* (opts) {
      const clientId = opts.ctx.clientId;
      if (!clientId) {
        throw new Error('ClientID not found in request context');
      }
      try {
        onClientConnect({
          clientId,
          clientName: opts.input.clientName,
          userId: opts.ctx.session.user.id,
        });
        for await (const event of subscribe(clientId, 'general', opts.signal)) {
          // Scary type assertion
          yield (event as unknown as [EventData['general']])[0];
        }
      }
      finally {
        onClientDisconnect(clientId);
      }
    }),
  onSyncProgressEvent: mkSimpleEventChannelProcedure('syncProgress'),
  ensureConnection,
  sendMessageToClient,
  getActiveClients: getActiveClientProcedure,
});
