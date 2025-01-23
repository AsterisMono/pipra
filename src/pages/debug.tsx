import type { SongId } from '~pipra/types/branded';
import { AirplayIcon, Play, PlayIcon, PlusIcon, Share, Trash2Icon } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { LoadingButton } from '~pipra/components/LoadingButton';
import { Badge } from '~pipra/components/ui/badge';
import { Button } from '~pipra/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '~pipra/components/ui/popover';
import { Textarea } from '~pipra/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~pipra/components/ui/tooltip';
import { H1, H2, P } from '~pipra/components/ui/typography';
import { useSendMessageToClient } from '~pipra/hooks/useSendMessageToClient';
import { useSyncMusicRegistry } from '~pipra/hooks/useSyncMusicRegistry';
import { geistMono } from '~pipra/lib/fonts';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

export default function DebugPage() {
  const { data, isLoading } = trpc.user.userInfo.useQuery();
  const { data: songs, fetchNextPage } = trpc.musicRegistry.querySongs.useInfiniteQuery({
    query: {
      orderBy: {
        createdAt: 'desc',
      },
    },
    limit: 10,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });
  const { data: activeClients, refetch } = trpc.pipraNetwork.getActiveClients.useQuery();
  const status = usePipraGlobalState(state => state.pipraNetworkStatus);
  const { mutate: purgeCache } = trpc.musicRegistry.purgeCache.useMutation();

  const queue = usePipraPlaybackState(state => state.queue);
  const queueIndex = usePipraPlaybackState(state => state.queueIndex);
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  const append = usePipraPlaybackState(state => state.append);
  const remove = usePipraPlaybackState(state => state.remove);
  const syncStateFromRemote = usePipraPlaybackState(state => state.syncStateFromRemote);
  const getSerializableState = usePipraPlaybackState(state => state.getSerializableState);

  const thisClientId = usePipraSessionState(state => state.clientId);

  const [state, setState] = useState<string>(JSON.stringify(getSerializableState()));

  const send = useSendMessageToClient();
  const logout = usePipraGlobalState(state => state.logout);
  const { sync, isSyncing } = useSyncMusicRegistry();

  return (
    <div className="py-8 px-12 flex flex-col gap-4">
      <H1>
        {isLoading
          ? 'Loading...'
          : `Welcome, ${data?.displayName}`}
      </H1>

      <div className="flex flex-row items-center gap-2">
        <P>
          PipraNetwork status:
        </P>
        {status === 'active'
          ? <Badge>OK</Badge>
          : status === 'connecting'
            ? <Badge variant="secondary">Connecting</Badge>
            : status === 'error'
              ? <Badge variant="destructive">Error</Badge>
              : <Badge variant="secondary">Inactive</Badge>}
      </div>

      <div className="flex flex-row gap-4">
        <Button onClick={logout}>Logout</Button>
        <Button onClick={() => refetch()}>Refresh Clients</Button>
        <LoadingButton onClick={() => sync()} isLoading={isSyncing}>Start Music Sync</LoadingButton>
        <Button onClick={() => purgeCache()}>Purge Cache</Button>
      </div>

      <div>
        <H2>Active clients</H2>
        <ul className={`my-6 ml-6 list-disc [&>li]:mt-2 ${geistMono.className}`}>
          {activeClients?.map(client => (
            <li key={client.clientId} className="flex flex-row items-center gap-2">
              {client.clientName}
              {' '}
              (
              {client.clientId}
              )
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={async () => {
                        const result = await send(
                          client.clientId,
                          { type: 'overrideClientPlaybackState', state: getSerializableState() },
                        );
                        if (result.ok) {
                          toast.success(`State replicated at ${client.clientId}`);
                        }
                        else {
                          toast.error('State replication timed out');
                        }
                      }}
                    >
                      <Share />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Replicate State</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>

            </li>
          ))}
        </ul>
      </div>

      <div>
        <H2>Playback State</H2>
        <Textarea className={`mb-4 ${geistMono.className}`} placeholder="Enter a new state..." value={state} onChange={e => setState(e.target.value)} />
        <div className="flex flex-row gap-2">
          <Button onClick={() => syncStateFromRemote(JSON.parse(state))}>Apply State</Button>
          <Button onClick={() => setState(JSON.stringify(getSerializableState()))}>Load current state</Button>
        </div>
      </div>

      <div>
        <H2>Queue</H2>
        <ul className={`my-6 ml-6 list-disc [&>li]:mt-2 ${geistMono.className}`}>
          {queue.map((queueItem, index) => (
            <li key={queueItem.renderKey} className="flex flex-row items-center gap-2">
              {queueItem.songId}
              <Button variant="outline" size="icon" onClick={() => remove(index)}>
                <Trash2Icon className="w-4 h-4" />
              </Button>
              {index === queueIndex ? <Play size={16} /> : null}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <H2>Songs</H2>
        <ul className={`my-6 ml-6 list-disc [&>li]:mt-2 ${geistMono.className}`}>
          {songs?.pages.flatMap(page => page.items).map(song => (
            <li key={song.id} className="flex flex-row items-center gap-2">
              {song.title}
              <Button
                variant="outline"
                size="icon"
                onClick={
                  () => {
                    replaceCurrentSong(song.id as SongId);
                  }
                }
              >
                <PlayIcon className="w-4 h-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => append(song.id as SongId)}
              >
                <PlusIcon className="w-4 h-4" />
              </Button>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => refetch()}
                  >
                    <AirplayIcon className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <P className="text-sm font-bold mb-2">Play on</P>
                  <div className={`flex flex-col gap-2 ${geistMono.className}`}>
                    {activeClients?.map(client => (
                      <Button
                        key={client.clientId}
                        variant="outline"
                        onClick={async () => {
                          const result = await send(
                            client.clientId,
                            { type: 'playOnClient', songId: song.id as SongId },
                          );
                          if (result.ok) {
                            toast.success(`Played on ${client.clientId}`);
                          }
                          else {
                            toast.error('Play on client timed out');
                          }
                        }}
                      >
                        {client.clientId === thisClientId ? `${client.clientName} (Self)` : client.clientName}
                      </Button>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
            </li>
          ))}
        </ul>
        <Button onClick={() => fetchNextPage()}>Load More</Button>
      </div>
    </div>
  );
}
