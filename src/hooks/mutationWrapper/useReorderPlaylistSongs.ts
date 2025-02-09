import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';

export function useReorderPlaylistSongs() {
  const utils = trpc.useUtils();

  const globalRefetch = useCallback(async () => {
    void utils.musicRegistry.getInfinitePlaylists.invalidate();
    void utils.musicRegistry.queryInfiniteSongs.invalidate();
    void utils.musicRegistry.getPlaylist.invalidate();
  }, [utils]);

  const { mutateAsync: reorderPlaylistSongs, isPending: isMutating } = trpc.musicRegistry.reorderPlaylistSongs.useMutation({
    onSettled: async () => {
      await globalRefetch();
    },
  });

  return { reorderPlaylistSongs, isMutating };
}
