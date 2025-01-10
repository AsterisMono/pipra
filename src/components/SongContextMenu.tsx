import { Airplay, DiscAlbum, Monitor, Play, Plus, Share, UserRound } from 'lucide-react';
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
} from '~pipra/components/ui/context-menu';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { trpc } from '~pipra/lib/trpc';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

function RemotePlaySubMenu() {
  const { data: activeClients, isLoading } = trpc.pipraNetwork.getActiveClients.useQuery();
  const currentClientId = usePipraSessionState(state => state.clientId);

  return (
    <ContextMenuSub>
      <ContextMenuSubTrigger>
        <Airplay size={16} className="mr-2" />
        Play on...
      </ContextMenuSubTrigger>
      <ContextMenuSubContent className="w-48">
        <ContextMenuItem disabled>
          Remote Clients
        </ContextMenuItem>
        <ContextMenuSeparator />
        {isLoading
          ? (
              <ContextMenuItem>
                <Skeleton className="w-full h-3" />
              </ContextMenuItem>
            )
          : activeClients?.filter(({ clientId }) => clientId !== currentClientId).map(({ clientId, clientName }) => (
            <ContextMenuItem key={clientId}>
              <Monitor size={16} className="mr-2" />
              {clientName}
            </ContextMenuItem>
          ))}
      </ContextMenuSubContent>
    </ContextMenuSub>
  );
}

export function SongContextMenu() {
  return (
    <ContextMenuContent className="w-64">
      <ContextMenuItem>
        <Play size={16} fill="white" className="mr-2" />
        Play
      </ContextMenuItem>
      <ContextMenuItem>
        <Plus size={16} fill="white" className="mr-2" />
        Add to Queue
      </ContextMenuItem>
      <RemotePlaySubMenu />
      <ContextMenuSeparator />
      <ContextMenuItem>
        <UserRound size={16} className="mr-2" />
        Go to Artist
      </ContextMenuItem>
      <ContextMenuItem>
        <DiscAlbum size={16} className="mr-2" />
        Go to Album
      </ContextMenuItem>
      <ContextMenuSeparator />
      <ContextMenuItem>
        <Share size={16} className="mr-2" />
        Share
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
