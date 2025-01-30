/* eslint-disable no-console */
import type { SongId } from '~pipra/types/branded';
import { diff } from 'deep-object-diff';
import { MonitorSpeaker, Play, PlayIcon, PlusIcon, Trash2Icon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useErrorBoundary } from 'react-error-boundary';
import { LoadingButton } from '~pipra/components/LoadingButton';
import { Badge } from '~pipra/components/ui/badge';
import { Button } from '~pipra/components/ui/button';
import { Textarea } from '~pipra/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '~pipra/components/ui/tooltip';
import { H1, H2, P } from '~pipra/components/ui/typography';
import { useSyncMusicRegistry } from '~pipra/hooks/useSyncMusicRegistry';
import { geistMono } from '~pipra/lib/fonts';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

export default function DebugPage() {
  const { data, isLoading } = trpc.user.userInfo.useQuery();
  const { data: songs, fetchNextPage } = trpc.musicRegistry.queryInfiniteSongs.useInfiniteQuery({
    query: { type: 'all' },
    limit: 10,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });
  const { data: activeClients, refetch } = trpc.pipraNetwork.getMyActiveClients.useQuery();
  const status = usePipraGlobalState(state => state.pipraNetworkStatus);
  const { mutate: purgeCache } = trpc.musicRegistry.purgeCache.useMutation();

  const queue = usePipraPlaybackState(state => state.queue);
  const queueIndex = usePipraPlaybackState(state => state.queueIndex);
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  const append = usePipraPlaybackState(state => state.append);
  const remove = usePipraPlaybackState(state => state.remove);
  const leadingClient = usePipraPlaybackState(state => state.leadingClient);
  const setLeadingClient = usePipraPlaybackState(state => state.setLeadingClient);

  const [state, setState] = useState<string>(JSON.stringify(usePipraPlaybackState.getInitialState()));

  const logout = usePipraGlobalState(state => state.logout);
  const { sync, isSyncing } = useSyncMusicRegistry();

  useEffect(() => {
    const unsub = usePipraPlaybackState.subscribe((state, prev) => {
      console.log('Playback state changed: ', diff(prev, state));
    });
    return unsub;
  }, []);

  const { showBoundary } = useErrorBoundary();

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
        <Button onClick={() => {
          logout();
          showBoundary(new Error('UNAUTHORIZED'));
        }}
        >
          Logout
        </Button>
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
                      onClick={
                        () => setLeadingClient(client)
                      }
                      disabled={client.clientId === leadingClient?.clientId}
                    >
                      <MonitorSpeaker />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Set leader</p>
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
          <Button onClick={() => setState(JSON.stringify(usePipraPlaybackState.getState()))}>Load current state</Button>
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
            </li>
          ))}
        </ul>
        <Button onClick={() => fetchNextPage()}>Load More</Button>
      </div>
    </div>
  );
}
