import { skipToken } from '@tanstack/react-query';
import { isNil } from 'lodash-es';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { createJSONStorage } from 'zustand/middleware';
import { CLIENT_DISCONNECT_GRACE_PERIOD_MS } from '~pipra/constants';
import { useClientInfo } from '~pipra/hooks/loginHooks';
import { geistMono } from '~pipra/lib/fonts';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { useOutgoingMessageState } from '~pipra/lib/zustandStores/outgoingMessageState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { createServerPersistedStorage } from '~pipra/lib/zustandStores/playbackState/persistEngine';

export type PipraNetworkStatus = 'inactive' | 'connecting' | 'active' | 'error';

const StatusMap: Record<'idle' | 'error' | 'connecting' | 'pending', PipraNetworkStatus> = {
  idle: 'inactive',
  error: 'error',
  connecting: 'connecting',
  pending: 'active',
};

export const PipraNetworkConnector: React.FC = () => {
  const { clientId, clientName } = useClientInfo();
  const isAuthenticated = usePipraGlobalState(state => state.isAuthenticated);
  const pathname = usePathname();

  const shouldConnect = isAuthenticated && !isNil(clientId);
  const input = useMemo(() => shouldConnect ? { clientId, clientName } : skipToken, [clientId, clientName, shouldConnect]);

  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  const syncStateFromRemote = usePipraPlaybackState(state => state.syncStateFromRemote);

  const { mutate: sendMessageToClient } = trpc.pipraNetwork.sendMessageToClient.useMutation();
  const { ack } = useOutgoingMessageState();

  const { status } = trpc.pipraNetwork.onGeneralEvent.useSubscription(input, {
    onData: (data) => {
      if (pathname === '/debug') {
        toast.info('Pipra Network message', {
          description: <span className={`${geistMono.className}`}>{JSON.stringify(data)}</span>,
        });
      }
      /**
       * Message handler
       * This will be massive!
       */
      const { payload } = data;
      if (payload.type === 'ack') {
        ack(payload.ackEventId, payload);
      }
      else if (payload.type === 'playOnClient') {
        replaceCurrentSong(payload.songId);
      }
      else if (payload.type === 'overrideClientPlaybackState') {
        syncStateFromRemote(payload.state);
      }
      /**
       * Send a receipt
       */
      if (data.fromClient && payload.type !== 'ack') {
        sendMessageToClient({ toClientId: data.fromClient, payload: { type: 'ack', ackEventId: data.id } });
      }
    },
  });
  const { mutate: ensureConnectionMutate } = trpc.pipraNetwork.ensureConnection.useMutation();
  const setStatus = usePipraGlobalState(state => state.setPipraNetworkStatus);
  const pipraNetworkStatus: PipraNetworkStatus = input === skipToken ? 'inactive' : StatusMap[status];
  const trpcClient = trpc.useUtils().client;

  const ensureConnection = useCallback(
    () => clientId && ensureConnectionMutate({ clientId, clientName }),
    [clientId, clientName, ensureConnectionMutate],
  );

  useEffect(() => {
    setStatus(pipraNetworkStatus);
    if (pipraNetworkStatus === 'active') {
      const confirmationTimer = setTimeout(ensureConnection, CLIENT_DISCONNECT_GRACE_PERIOD_MS);
      return () => {
        clearTimeout(confirmationTimer);
      };
    }
  }, [ensureConnection, pipraNetworkStatus, setStatus]);

  useEffect(() => {
    const persist = usePipraPlaybackState.persist;
    if (pipraNetworkStatus === 'active') {
      // eslint-disable-next-line no-console
      console.log('PipraNetwork is available, switching to remote state storage');
      persist.setOptions({
        storage: createServerPersistedStorage(trpcClient),
      });
    }
    else {
      console.warn('PipraNetwork is offline, switching to local state storage');
      persist.setOptions({
        storage: createJSONStorage(() => localStorage),
      });
    }
  }, [trpcClient, pipraNetworkStatus]);
  return <></>;
};
