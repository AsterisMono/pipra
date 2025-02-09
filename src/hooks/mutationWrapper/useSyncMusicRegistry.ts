import { skipToken } from '@tanstack/react-query';
import { useCallback, useRef } from 'react';
import { toast } from 'sonner';
import { trpc } from '~pipra/lib/trpc';

export function useSyncMusicRegistry() {
  // TODO: Extract this to a hook
  const sonnerRef = useRef<ReturnType<typeof toast.loading>>(null);
  const utils = trpc.useUtils();
  const { mutate, isPending: isSyncing } = trpc.musicRegistry.syncRegistry.useMutation({
    onSuccess: () => {
      toast.success('Sync completed', {
        id: sonnerRef.current ?? undefined,
      });
      utils.musicRegistry.queryInfiniteSongs.invalidate();
      utils.musicRegistry.getInfiniteAlbums.invalidate();
      utils.musicRegistry.getInfiniteArtists.invalidate();
      utils.musicRegistry.getInfinitePlaylists.invalidate();
      utils.musicRegistry.getSong.invalidate();
      utils.musicRegistry.getAlbum.invalidate();
      utils.musicRegistry.getArtist.invalidate();
      utils.musicRegistry.getPlaylist.invalidate();
    },
  });

  trpc.pipraNetwork.onSyncProgressEvent.useSubscription(isSyncing ? void 0 : skipToken, {
    onData: (data) => {
      if (!sonnerRef.current)
        return;
      toast.loading(`Syncing... (${data.current} / ${data.total})`, {
        id: sonnerRef.current,
      });
    },
  });

  const sync = useCallback(() => {
    sonnerRef.current = toast.loading('Syncing...');
    mutate();
  }, [mutate]);

  return { sync, isSyncing };
}
