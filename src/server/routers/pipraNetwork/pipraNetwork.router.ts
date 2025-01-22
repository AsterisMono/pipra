import {
  onClientConnect,
  onClientDisconnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import { subscribe } from '~pipra/server/lib/pipraNetwork/eventChannel';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';
import {
  ensureConnection,
  getActiveClientProcedure,
  mkEventChannelProcedure,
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
        yield * subscribe(clientId, 'general', opts.signal);
      }
      finally {
        onClientDisconnect(clientId);
      }
    }),
  onSyncProgressEvent: mkEventChannelProcedure('syncProgress'),
  ensureConnection,
  sendMessageToClient,
  getActiveClients: getActiveClientProcedure,
});
