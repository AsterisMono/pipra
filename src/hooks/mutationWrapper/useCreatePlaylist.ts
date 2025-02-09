import { trpc } from '~pipra/lib/trpc';

export function useCreatePlaylist() {
  const utils = trpc.useUtils();
  const { mutateAsync, isPending } = trpc.musicRegistry.createPlaylist.useMutation({
    onSettled: async () => {
      await utils.musicRegistry.getInfinitePlaylists.invalidate();
    },
  });
  return { createPlaylist: mutateAsync, isMutating: isPending };
}
