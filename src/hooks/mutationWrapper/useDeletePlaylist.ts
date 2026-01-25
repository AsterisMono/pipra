import { useRouter } from 'next/router';
import { toast } from 'sonner';
import { trpc } from '~pipra/lib/trpc';

export function useDeletePlaylist() {
  const utils = trpc.useUtils();
  const router = useRouter();
  const { mutateAsync, isPending } = trpc.musicRegistry.deletePlaylist.useMutation({
    onSuccess: (item) => {
      utils.musicRegistry.getInfinitePlaylists.invalidate();
      toast.success(`Deleted playlist '${item.name}'`);
      if (router.query.playlistId && router.query.playlistId === item.id) {
        router.replace('/');
      }
    },
  });
  return { deletePlaylist: mutateAsync, isMutating: isPending };
}
