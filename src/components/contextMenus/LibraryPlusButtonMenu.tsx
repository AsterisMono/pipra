import type { ReactNode } from 'react';
import { FolderPlus, Settings } from 'lucide-react';
import { useRouter } from 'next/router';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '~pipra/components/ui/dropdown-menu';
import { useCreateNewPlaylist } from '~pipra/hooks/mutationWrapper/useCreatePlaylist';

export function LibraryPlusButtonMenu({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { createNewPlaylist } = useCreateNewPlaylist();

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
