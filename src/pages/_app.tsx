/* eslint-disable react-refresh/only-export-components */
import type { AppProps, AppType } from 'next/app'
import type { SongId } from '~pipra/types/branded'
import { ThemeProvider } from 'next-themes'
import { Geist } from 'next/font/google'
import { useEffect } from 'react'
import { LoginDialog } from '~pipra/components/LoginDialog'
import { PipraNetworkConnector } from '~pipra/components/PipraNetworkConnector'
import { useInitializeClientInfo } from '~pipra/hooks/loginHooks'
import { usePipraPlayerPlaybackControls } from '~pipra/hooks/usePipraPlayer'
import { trpc } from '~pipra/lib/trpc'
import { usePipraGlobalState } from '~pipra/lib/zustandStores'
import '~pipra/lib/i18n'
import '~pipra/styles/globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const App: AppType = ({ Component, pageProps }: AppProps) => {
  const initializeClientInfo = useInitializeClientInfo()
  const nowPlaying = usePipraGlobalState(state => state.nowPlaying)
  const { load } = usePipraPlayerPlaybackControls()

  useEffect(() => {
    initializeClientInfo()
    if (nowPlaying) {
      load(nowPlaying.id as SongId, false)
    }
  }, [initializeClientInfo, load, nowPlaying])

  return (
    <ThemeProvider defaultTheme="dark" attribute="class">
      <main className={geistSans.className}>
        <LoginDialog />
        <PipraNetworkConnector />
        <Component {...pageProps} />
      </main>
    </ThemeProvider>
  )
}

export default trpc.withTRPC(App)
