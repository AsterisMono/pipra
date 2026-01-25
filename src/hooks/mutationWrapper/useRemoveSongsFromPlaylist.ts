import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';

export function useRemoveSongsFromPlaylist() {
  const utils = trpc.useUtils();

  const globalRefetch = useCallback(async () => {
    void utils.musicRegistry.getInfinitePlaylists.invalidate();
    void utils.musicRegistry.isSongInPlaylist.invalidate();
    void utils.musicRegistry.queryInfiniteSongs.invalidate();
    void utils.musicRegistry.getPlaylist.invalidate();
  }, [utils]);

  const { mutateAsync: removeSongsFromPlaylist, isPending: isMutating } = trpc.musicRegistry.removeSongsFromPlaylist.useMutation({
    onSettled: async () => await globalRefetch(),
  });

  return { removeSongsFromPlaylist, isMutating };
}
