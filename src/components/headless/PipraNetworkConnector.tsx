import { skipToken } from '@tanstack/react-query';
import { isNil } from 'lodash-es';
import { usePathname } from 'next/navigation';
import { useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { createJSONStorage } from 'zustand/middleware';
import { geistMono } from '~pipra/lib/fonts';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { createServerPersistedStorage } from '~pipra/lib/zustandStores/playbackState/persistEngine';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

export type PipraNetworkStatus = 'inactive' | 'connecting' | 'active' | 'error';

const StatusMap: Record<'idle' | 'error' | 'connecting' | 'pending', PipraNetworkStatus> = {
  idle: 'inactive',
  error: 'error',
  connecting: 'connecting',
  pending: 'active',
};

export const PipraNetworkConnector: React.FC = () => {
  const clientId = usePipraSessionState(state => state.clientId);
  const clientName = usePipraSessionState(state => state.clientName);
  const isAuthenticated = usePipraGlobalState(state => state.isAuthenticated);
  const pathname = usePathname();

  if (!isAuthenticated) {
    throw new Error('UNAUTHORIZED');
  }

  const shouldConnect = isAuthenticated && !isNil(clientId);
  const input = useMemo(() => shouldConnect ? { clientId, clientName } : skipToken, [clientId, clientName, shouldConnect]);

  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);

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
      if (data.type === 'playOnClient') {
        replaceCurrentSong(data.songId);
      }
      else if (data.type === 'invalidatePlaybackState') {
        usePipraPlaybackState.persist.rehydrate();
      }
    },
  });
  const setStatus = usePipraGlobalState(state => state.setPipraNetworkStatus);
  const pipraNetworkStatus: PipraNetworkStatus = input === skipToken ? 'inactive' : StatusMap[status];
  const trpcClient = trpc.useUtils().client;

  useEffect(() => {
    setStatus(pipraNetworkStatus);
    const persist = usePipraPlaybackState.persist;
    if (pipraNetworkStatus === 'active') {
      // eslint-disable-next-line no-console
      console.log('PipraNetwork is available, switching to remote state storage');
      persist.setOptions({
        storage: createServerPersistedStorage(trpcClient),
      });
      // TODO: Maybe: conflict resolution
      persist.rehydrate();
    }
    else {
      console.warn('PipraNetwork is offline, switching to local state storage');
      persist.setOptions({
        storage: createJSONStorage(() => localStorage),
      });
    }
  }, [trpcClient, pipraNetworkStatus, setStatus]);
  return <></>;
};
