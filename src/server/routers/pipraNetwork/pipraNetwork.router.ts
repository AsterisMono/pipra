import { router } from '~pipra/server/lib/trpc';
import {
  deleteServerPlaybackStateProcedure,
  getMyActiveClientsProcedure,
  getServerPlaybackStateProcedure,
  mkEventChannelProcedure,
  onGeneralEventProcedure,
  setServerPlaybackStateProcedure,
} from '~pipra/server/routers/pipraNetwork/pipraNetwork.procedures';

export const pipraNetworkRouter = router({
  onGeneralEvent: onGeneralEventProcedure,
  onSyncProgressEvent: mkEventChannelProcedure('syncProgress'),
  getMyActiveClients: getMyActiveClientsProcedure,
  getServerPlaybackState: getServerPlaybackStateProcedure,
  setServerPlaybackState: setServerPlaybackStateProcedure,
  deleteServerPlaybackState: deleteServerPlaybackStateProcedure,
});
