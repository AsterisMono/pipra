import { AudioLines } from 'lucide-react';
import { trpc } from '~pipra/lib/trpc';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

export function RemotePlayIndicator() {
  const { data: activeClients } = trpc.pipraNetwork.getActiveClients.useQuery();
  const leadingClient = usePipraPlaybackState(state => state.leadingClient);
  const thisClientId = usePipraSessionState(state => state.clientId);
  const shouldDisplay = activeClients && leadingClient !== thisClientId;
  return shouldDisplay && (
    <div className="rounded-sm bg-primary text-primary-foreground mt-1 px-2 font-semibold flex justify-end items-center gap-2 text-[14px] h-6">
      <AudioLines size={16} />
      Playing on
      {' '}
      {activeClients?.find(it => it.clientId === leadingClient)?.clientName }
    </div>
  );
}
