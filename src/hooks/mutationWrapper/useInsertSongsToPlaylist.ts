import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';

export function useInsertSongsToPlaylist() {
  const utils = trpc.useUtils();

  const globalRefetch = useCallback(async () => {
    void utils.musicRegistry.getInfinitePlaylists.invalidate();
    void utils.musicRegistry.queryInfiniteSongs.invalidate();
    void utils.musicRegistry.getPlaylist.invalidate();
  }, [utils]);

  const { mutateAsync: insertSongsToPlaylist, isPending: isMutating } = trpc.musicRegistry.insertSongsToPlaylist.useMutation({
    onSettled: async () => {
      await globalRefetch();
    },
  });

  return {
    insertSongsToPlaylist,
    isMutating,
  };
}
