import { isNil } from 'lodash-es';
import { AudioLines } from 'lucide-react';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

export function RemotePlayIndicator() {
  const leadingClient = usePipraPlaybackState(state => state.leadingClient);
  const thisClientId = usePipraSessionState(state => state.clientId);
  const shouldDisplay = !isNil(leadingClient) && leadingClient.clientId !== thisClientId;
  return shouldDisplay && (
    <div className="rounded-sm bg-primary text-primary-foreground mt-1 px-2 font-semibold flex justify-end items-center gap-2 text-[14px] h-6">
      <AudioLines size={16} />
      Playing on
      {' '}
      {leadingClient.clientName}
    </div>
  );
}
