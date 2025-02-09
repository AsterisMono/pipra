import { FolderPlus, Settings } from 'lucide-react';
import { useRouter } from 'next/router';
import { type ReactNode, useCallback } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '~pipra/components/ui/dropdown-menu';
import { trpc } from '~pipra/lib/trpc';

export function LibraryPlusButtonMenu({ children }: { children: ReactNode }) {
  const utils = trpc.useUtils();
  const { mutateAsync } = trpc.musicRegistry.createPlaylist.useMutation();
  const router = useRouter();

  const createNewPlaylist = useCallback(async () => {
    const { totalCount } = await utils.musicRegistry.getInfinitePlaylists.fetch({ limit: 1 });
    const nextIndex = totalCount + 1;
    const newPlaylist = await mutateAsync({ name: `New Playlist #${nextIndex}`, description: '' });
    await utils.musicRegistry.getInfinitePlaylists.invalidate();

    return newPlaylist;
  }, [mutateAsync, utils]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {children}
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-56" align="start">
        <DropdownMenuItem
          onClick={async () => {
            const newPlaylist = await createNewPlaylist();
            router.push(`/playlist/${newPlaylist.id}`);
          }}
        >
          <FolderPlus />
          Create Playlist
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem>
          <Settings />
          Manage library...
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
