import { skipToken } from '@tanstack/react-query';
import { isNil } from 'lodash-es';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { CLIENT_DISCONNECT_GRACE_PERIOD_MS } from '~pipra/constants';
import { useClientInfo } from '~pipra/hooks/loginHooks';
import { geistMono } from '~pipra/lib/fonts';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { useOutgoingMessageState } from '~pipra/lib/zustandStores/outgoingMessageState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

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
  const setNewState = usePipraPlaybackState(state => state.setNewState);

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
        setNewState(payload.state);
      }
      /**
       * Send a receipt
       */
      if (data.fromClient && payload.type !== 'ack') {
        sendMessageToClient({ toClientId: data.fromClient, payload: { type: 'ack', ackEventId: data.id } });
      }
    },
  });
  const { mutate: ensureConnection } = trpc.pipraNetwork.ensureConnection.useMutation();
  const setStatus = usePipraGlobalState(state => state.setPipraNetworkStatus);

  useEffect(() => {
    const pipraNetworkStatus: PipraNetworkStatus = input === skipToken ? 'inactive' : StatusMap[status];
    setStatus(pipraNetworkStatus);

    if (StatusMap[status] === 'active' && !isNil(clientId)) {
      const confirmationTimer = setTimeout(() => {
        ensureConnection({ clientId, clientName });
      }, CLIENT_DISCONNECT_GRACE_PERIOD_MS);
      return () => {
        clearTimeout(confirmationTimer);
      };
    }
  }, [clientId, clientName, input, ensureConnection, setStatus, status]);
  return <></>;
};
