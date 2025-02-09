import type { PlaylistId, SongId } from '~pipra/types/branded';
import { useCallback } from 'react';
import { toast } from 'sonner';
import { trpc } from '~pipra/lib/trpc';

export function useAddSongsToPlaylist() {
  const utils = trpc.useUtils();

  const globalRefetch = useCallback(async () => {
    void utils.musicRegistry.getInfinitePlaylists.invalidate();
    void utils.musicRegistry.queryInfiniteSongs.invalidate();
    void utils.musicRegistry.getPlaylist.invalidate();
    void utils.musicRegistry.isSongInPlaylist.invalidate();
  }, [utils]);

  const { mutateAsync, isPending: isMutating } = trpc.musicRegistry.addSongsToPlaylist.useMutation({
    onSettled: async () => await globalRefetch(),
  });

  const addSongsToPlaylist = useCallback(async (playlistId: PlaylistId, songs: SongId[]) => {
    const result = await mutateAsync({ playlistId, songs });
    toast.success(
      `Added ${result.added.length} items to playlist`,
      {
        description: result.alreadyInPlaylist.length > 0
          ? `${result.alreadyInPlaylist.length} items were already in playlist`
          : undefined,
      },
    );
    return result;
  }, [mutateAsync]);

  return { addSongsToPlaylist, isMutating };
}
