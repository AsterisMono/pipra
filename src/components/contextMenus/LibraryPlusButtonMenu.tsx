import { FolderPlus, Settings } from 'lucide-react';
import { useRouter } from 'next/router';
import { type ReactNode, useCallback } from 'react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '~pipra/components/ui/dropdown-menu';
import { useCreatePlaylist } from '~pipra/hooks/mutationWrapper/useCreatePlaylist';
import { useGetPlaylistCount } from '~pipra/hooks/queryWrapper/useGetPlaylistCount';
import { trpc } from '~pipra/lib/trpc';

export function LibraryPlusButtonMenu({ children }: { children: ReactNode }) {
  const utils = trpc.useUtils();
  const router = useRouter();
  const { createPlaylist } = useCreatePlaylist();
  const getPlaylistCount = useGetPlaylistCount();

  const createNewPlaylist = useCallback(async () => {
    const nextIndex = await getPlaylistCount() + 1;
    const newPlaylist = await createPlaylist({ name: `New Playlist #${nextIndex}`, description: '' });
    await utils.musicRegistry.getInfinitePlaylists.invalidate();

    return newPlaylist;
  }, [createPlaylist, getPlaylistCount, utils]);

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
