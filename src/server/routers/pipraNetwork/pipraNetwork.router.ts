import { PipraClientSignatureSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import {
  onClientConnect,
  onClientDisconnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import { subscribe } from '~pipra/server/lib/pipraNetwork/eventChannel';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';
import {
  deleteStateProcedure,
  ensureConnection,
  getActiveClientProcedure,
  getStateProcedure,
  mkEventChannelProcedure,
  setStateProcedure,
} from '~pipra/server/routers/pipraNetwork/pipraNetwork.procedures';

export const pipraNetworkRouter = router({
  onGeneralEvent: protectedProcedure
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
    }),
  onSyncProgressEvent: mkEventChannelProcedure('syncProgress'),
  ensureConnection,
  getActiveClients: getActiveClientProcedure,
  getServerPlaybackState: getStateProcedure,
  setServerPlaybackState: setStateProcedure,
  deleteServerPlaybackState: deleteStateProcedure,
});
