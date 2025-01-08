import type { ClientId } from '~pipra/types/branded';
import { PlaybackStoreContext, storeMap } from '~pipra/lib/zustandStores/playbackState';

export default function PlaybackStoreProvider({ children, clientId }: { children: React.ReactNode, clientId: 'local' | ClientId }) {
  const store = storeMap.get(clientId);
  if (!store) {
    throw new Error(`No playback store found for clientId: ${clientId}`);
  }
  return (
    <PlaybackStoreContext value={store}>
      {children}
    </PlaybackStoreContext>
  );
}
