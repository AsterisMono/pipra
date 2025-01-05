import type { ClientId } from '~pipra/types/branded';
import {
  onClientConnect,
  onClientDisconnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import { router } from '~pipra/server/lib/trpc';
import {
  ensureConnection,
  mkEventChannelProcedure,
  overrideClientPlaybackState,
  playOnClient,
} from '~pipra/server/routers/pipraNetwork/pipraNetwork.procedures';

export const pipraNetworkRouter = router({
  onGeneralEvent: mkEventChannelProcedure('general', {
    onSubscribed: ({ clientId, clientName }, ctx) => {
      onClientConnect({
        clientId: clientId as ClientId,
        clientName,
        userId: ctx.session.user.id,
      });
    },
    onClosed: ({ clientId }) => {
      onClientDisconnect(clientId as ClientId);
    },
  }),
  ensureConnection,
  onSyncProgress: mkEventChannelProcedure('syncProgress'),
  playOnClient,
  overrideClientPlaybackState,
});
