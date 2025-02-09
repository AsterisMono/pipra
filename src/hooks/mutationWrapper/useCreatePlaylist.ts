import type { SongId } from '~pipra/types/branded';
import { useCallback } from 'react';
import { useAddSongsToPlaylist } from '~pipra/hooks/mutationWrapper/useAddSongsToPlaylist';
import { useGetPlaylistCount } from '~pipra/hooks/queryWrapper/useGetPlaylistCount';
import { trpc } from '~pipra/lib/trpc';

export function useCreateNewPlaylist() {
  const getPlaylistCount = useGetPlaylistCount();
  const { addSongsToPlaylist } = useAddSongsToPlaylist();
  const { mutateAsync, isPending } = trpc.musicRegistry.createPlaylist.useMutation();

  const createNewPlaylist = useCallback(async (withInitialSongIds?: SongId[]) => {
    const nextIndex = await getPlaylistCount() + 1;
    const newPlaylist = await mutateAsync({ name: `New Playlist #${nextIndex}`, description: '' });
    if (withInitialSongIds) {
      await addSongsToPlaylist(newPlaylist.id, withInitialSongIds);
    };

    return newPlaylist;
  }, [addSongsToPlaylist, getPlaylistCount, mutateAsync]);

  return { createNewPlaylist, isMutating: isPending };
}
