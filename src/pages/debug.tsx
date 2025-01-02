import type { SongId } from '~pipra/types/branded'
import { PlayIcon } from 'lucide-react'
import { useGlobalAudioPlayer } from 'react-use-audio-player'
import { AudioSeeker } from '~pipra/components/mediaControlBar/AudioSeeker'
import { PlayControlButton } from '~pipra/components/mediaControlBar/PlayControlButton'
import { Badge } from '~pipra/components/ui/badge'
import { Button } from '~pipra/components/ui/button'
import { H1, H2, P } from '~pipra/components/ui/typography'
import { useLogout } from '~pipra/hooks/loginHooks'
import { usePipraNetworkStatus } from '~pipra/hooks/pipraNetwork'
import { geistMono } from '~pipra/lib/fonts'
import { trpc } from '~pipra/lib/trpc'
import { usePipraGlobalState } from '~pipra/lib/zustandStores'

function getSongSource(songId: SongId) {
  return `/api/stream/${songId}`
}

export default function DebugPage() {
  const { data, isLoading } = trpc.user.userInfo.useQuery()
  const { data: songs, fetchNextPage } = trpc.musicRegistry.getSongs.useInfiniteQuery({ limit: 10 }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  })
  const { data: activeClients, refetch } = trpc.user.getActiveClient.useQuery()
  const status = usePipraNetworkStatus()
  const { mutate: syncRegistry } = trpc.musicRegistry.syncRegistry.useMutation()
  const { mutate: purgeCache } = trpc.musicRegistry.purgeCache.useMutation()
  const logout = useLogout()

  const { load } = useGlobalAudioPlayer()

  const nowPlaying = usePipraGlobalState(state => state.nowPlaying)
  const setNowPlaying = usePipraGlobalState(state => state.setNowPlaying)

  return (
    <div className="my-8 mx-12 flex flex-col gap-4">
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

      <div>
        <H2>Active clients</H2>
        <ul className={`my-6 ml-6 list-disc [&>li]:mt-2 ${geistMono.className}`}>
          {activeClients?.map(client => (
            <li key={client.clientId}>
              {client.clientName}
              {' '}
              (
              {client.clientId}
              )
            </li>
          ))}
        </ul>
      </div>
      <div className="flex flex-row gap-4">
        <Button onClick={logout}>Logout</Button>
        <Button onClick={() => refetch()}>Refresh Clients</Button>
        <Button onClick={() => syncRegistry()}>Start Music Sync</Button>
        <Button onClick={() => purgeCache()}>Purge Cache</Button>
      </div>

      <div>
        <H2>Playback</H2>
        <P className="mb-4">
          Currently playing:
          {' '}
          {nowPlaying?.title}
        </P>
        <div className="max-w-[720px] w-[40%] px-4 py-2 flex flex-col gap-1">
          <PlayControlButton />
          <AudioSeeker />
        </div>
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
                    load(getSongSource(song.id as SongId), {
                      autoplay: true,
                      format: 'mp3',
                      html5: true,
                    })
                    setNowPlaying(song)
                  }
                }
              >
                <PlayIcon className="w-4 h-4" />
              </Button>
            </li>
          ))}
        </ul>
        <Button onClick={() => fetchNextPage()}>Load More</Button>
      </div>
    </div>
  )
}
