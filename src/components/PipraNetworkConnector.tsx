import { skipToken } from '@tanstack/react-query'
import { isNil } from 'lodash-es'
import { usePathname } from 'next/navigation'
import { useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { CLIENT_DISCONNECT_GRACE_PERIOD_MS } from '~pipra/constants'
import { useClientInfo, useIsAuthenticated } from '~pipra/hooks/loginHooks'
import { useSetPipraNetworkStatus } from '~pipra/hooks/pipraNetwork'
import { usePipraPlayerPlaybackControls } from '~pipra/hooks/usePipraPlayer'
import { geistMono } from '~pipra/lib/fonts'
import { trpc } from '~pipra/lib/trpc'

export type PipraNetworkStatus = 'inactive' | 'connecting' | 'active' | 'error'

const StatusMap: Record<'idle' | 'error' | 'connecting' | 'pending', PipraNetworkStatus> = {
  idle: 'inactive',
  error: 'error',
  connecting: 'connecting',
  pending: 'active',
}

export const PipraNetworkConnector: React.FC = () => {
  const { clientId, clientName } = useClientInfo()
  const isAuthenticated = useIsAuthenticated()
  const pathname = usePathname()

  const shouldConnect = isAuthenticated && !isNil(clientId)
  const input = useMemo(() => shouldConnect ? { clientId, clientName } : skipToken, [clientId, clientName, shouldConnect])

  const { replaceCurrentSong } = usePipraPlayerPlaybackControls()

  const { status } = trpc.pipraNetwork.onGeneralEvent.useSubscription(input, {
    onData: (data) => {
      if (pathname === '/debug') {
        toast.info('Pipra Network message', {
          description: <span className={`${geistMono.className}`}>{JSON.stringify(data)}</span>,
        })
      }
      /**
       * Message handler
       * This will be massive!
       */
      if (data.type === 'playOnClient') {
        const { songId } = data
        replaceCurrentSong(songId)
      }
    },
  })
  const { mutate } = trpc.pipraNetwork.ensureConnection.useMutation()
  const setStatus = useSetPipraNetworkStatus()

  useEffect(() => {
    const pipraNetworkStatus: PipraNetworkStatus = input === skipToken ? 'inactive' : StatusMap[status]
    setStatus(pipraNetworkStatus)

    if (StatusMap[status] === 'active') {
      const confirmationTimer = setTimeout(() => {
        mutate({ clientId: clientId as string, clientName })
      }, CLIENT_DISCONNECT_GRACE_PERIOD_MS)
      return () => {
        clearTimeout(confirmationTimer)
      }
    }
  }, [clientId, clientName, input, mutate, setStatus, status])
  return <></>
}
