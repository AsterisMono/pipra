import { useEffect } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { createPlaybackStore, PlaybackStoreContext } from '~pipra/lib/zustandStores/playbackState';

export default function PlaybackStoreProvider({ children }: { children: React.ReactNode }) {
  const trpcClient = trpc.useUtils().client;
  const store = createPlaybackStore(trpcClient);
  useEffect(() => {
    console.warn('Playback store has been recreated');
  }, [store]);

  return (
    <PlaybackStoreContext value={store}>
      {children}
    </PlaybackStoreContext>
  );
}
