import type { SongOutput } from '~pipra/server/routers/musicRegistry/musicRegistry.procedures';
import type { ClientId, SongId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { Airplay, Check, CircleAlert, CornerDownRight, DiscAlbum, ExternalLink, Loader, Monitor, Play, Plus, Share, Trash, UserRound } from 'lucide-react';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import {
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuSeparator,
    ContextMenuSub,
    ContextMenuSubContent,
    ContextMenuSubTrigger,
} from '~pipra/components/ui/context-menu';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { useSendMessageToClient } from '~pipra/hooks/useSendMessageToClient';
import { trpc } from '~pipra/lib/trpc';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

interface RemotePlayMenuItemProps {
  songId: SongId
  clientId: ClientId
  clientName: string
}

function RemotePlayMenuClientItem({ songId, clientId, clientName }: RemotePlayMenuItemProps) {
  const send = useSendMessageToClient();
  const play = useCallback(async (clientId: ClientId) =>
    await send(clientId, { type: 'playOnClient', songId }), [send, songId]);
  const [actionState, setActionState] = useState<'idle' | 'waitingAck' | 'error' | 'success'>('idle');

  return (
    <ContextMenuItem
      key={clientId}
      onClick={async (e) => {
        e.preventDefault();
        setActionState('waitingAck');
        const result = await play(clientId);
        if (result.ok) {
          setActionState('success');
          toast.success(`Played on ${clientName}`);
        }
        else {
          setActionState('error');
          toast.error(`Failed to play on ${clientName}: ${result.err}`);
        }
      }}
    >
      <Monitor size={16} className="mr-2" />
      {clientName}
      {actionState === 'waitingAck' && <Loader size={16} className="ml-auto animate-spin" />}
      {actionState === 'success' && <Check size={16} className="ml-auto" color="green" />}
      {actionState === 'error' && <CircleAlert size={16} className="ml-auto" color="red" />}
    </ContextMenuItem>
  );
}

function RemotePlaySubMenu({ songId }: { songId: SongId }) {
  const { data: activeClients, isLoading } = trpc.pipraNetwork.getActiveClients.useQuery();
  const currentClientId = usePipraSessionState(state => state.clientId);

  const otherClients = activeClients?.filter(({ clientId }) => clientId !== currentClientId);

  return (
    <ContextMenuSub>
      <ContextMenuSubTrigger>
        <Airplay size={16} className="mr-2" />
        Play on...
      </ContextMenuSubTrigger>
      <ContextMenuSubContent className="w-64">
        {!isLoading && otherClients
          ? (
              <>
                <ContextMenuItem disabled>
                  {otherClients.length > 0 ? 'Remote Clients' : 'No remote clients found'}
                </ContextMenuItem>
                {otherClients.length > 0 && <ContextMenuSeparator />}
                {otherClients.map(({ clientId, clientName }) => (
                  <RemotePlayMenuClientItem
                    key={clientId}
                    songId={songId}
                    clientId={clientId}
                    clientName={clientName}
                  />
                ))}
              </>
            )
          : (
              <ContextMenuItem>
                <Skeleton className="w-full h-3" />
              </ContextMenuItem>
            )}
      </ContextMenuSubContent>
    </ContextMenuSub>
  );
}

export function SongContextMenu({ song, queueIndex }: { song: SongOutput, queueIndex?: number }) {
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  const appendToQueue = usePipraPlaybackState(state => state.append);
  const remove = usePipraPlaybackState(state => state.remove);
  const promote = usePipraPlaybackState(state => state.promote);
  const playNext = usePipraPlaybackState(state => state.playNext);

  return (
    <ContextMenuContent className="w-64">
      <ContextMenuItem onClick={() => replaceCurrentSong(song.id)}>
        <Play size={16} className="mr-2" />
        Play
      </ContextMenuItem>
      {isNil(queueIndex)
        ? (
            <ContextMenuItem onClick={() => appendToQueue(song.id)}>
              <Plus size={16} fill="white" className="mr-2" />
              Add to Queue
            </ContextMenuItem>
          )
        : (
            <ContextMenuItem onClick={() => remove(queueIndex)}>
              <Trash size={16} className="mr-2" />
              Remove from Queue
            </ContextMenuItem>
          )}
      <ContextMenuItem onClick={() => isNil(queueIndex) ? playNext(song.id) : promote(queueIndex)}>
        <CornerDownRight size={16} className="mr-2" />
        Play this next
      </ContextMenuItem>
      <RemotePlaySubMenu songId={song.id} />
      <ContextMenuSeparator />
      {/* TODO: Implement artist page */}
      <ContextMenuItem>
        <UserRound size={16} className="mr-2" />
        Go to Artist
      </ContextMenuItem>
      {/* TODO: Implement album page */}
      <ContextMenuItem disabled={!song.album}>
        <DiscAlbum size={16} className="mr-2" />
        Go to Album
      </ContextMenuItem>
      <ContextMenuSeparator />
      {song.sourceUrl && (
        <ContextMenuItem onClick={() => window.open(song.sourceUrl!, '_blank')}>
          <ExternalLink size={16} className="mr-2" />
          Go to Source...
        </ContextMenuItem>
      )}
      {/* TODO: Implement share */}
      <ContextMenuItem>
        <Share size={16} className="mr-2" />
        Share
      </ContextMenuItem>
    </ContextMenuContent>
  );
}
