import {
  onClientConnect,
  onClientDisconnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import { router } from '~pipra/server/lib/trpc';
import {
  ensureConnection,
  getActiveClientProcedure,
  mkEventChannelProcedure,
  sendMessageToClient,
} from '~pipra/server/routers/pipraNetwork/pipraNetwork.procedures';

export const pipraNetworkRouter = router({
  onGeneralEvent: mkEventChannelProcedure('general', {
    onSubscribed: ({ clientId, clientName }, ctx) => {
      onClientConnect({
        clientId,
        clientName,
        userId: ctx.session.user.id,
      });
    },
    onClosed: ({ clientId }) => {
      onClientDisconnect(clientId);
    },
  }),
  ensureConnection,
  onSyncProgress: mkEventChannelProcedure('syncProgress'),
  sendMessageToClient,
  getActiveClients: getActiveClientProcedure,
});
