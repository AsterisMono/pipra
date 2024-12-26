import type { ClientId } from '~pipra/types/branded';
import {
  onClientConnect,
  onClientDisconnect,
} from '~pipra/server/lib/pipraNetwork/clientManager';
import { router } from '~pipra/server/lib/trpc';
import {
  ensureConnection,
  mkEventChannelProcedure,
} from '~pipra/server/routers/eventChannel/eventChannel.procedures';

export const eventChannelRouter = router({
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
});
