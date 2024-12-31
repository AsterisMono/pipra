import { Geist_Mono } from 'next/font/google'
import { Badge } from '~pipra/components/ui/badge'
import { Button } from '~pipra/components/ui/button'
import { H1, H2, P } from '~pipra/components/ui/typography'
import { useLogout } from '~pipra/hooks/loginHooks'
import { usePipraNetworkStatus } from '~pipra/hooks/pipraNetwork'
import { trpc } from '~pipra/lib/trpc'

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})

export default function IndexPage() {
  const { data, isLoading } = trpc.user.userInfo.useQuery()
  const { data: songs, fetchNextPage } = trpc.musicRegistry.getSongs.useInfiniteQuery({ limit: 10 }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  })
  const { data: activeClients, refetch } = trpc.user.getActiveClient.useQuery()
  const status = usePipraNetworkStatus()
  const { mutate: syncRegistry } = trpc.musicRegistry.syncRegistry.useMutation()
  const logout = useLogout()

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
      </div>

      <div>
        <H2>Songs</H2>
        <ul className={`my-6 ml-6 list-disc [&>li]:mt-2 ${geistMono.className}`}>
          {songs?.pages.flatMap(page => page.items).map(song => (
            <li key={song.id}>
              {song.title}
            </li>
          ))}
        </ul>
        <Button onClick={() => fetchNextPage()}>Load More</Button>
      </div>

    </div>

  )
}
