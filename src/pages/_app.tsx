/* eslint-disable react-refresh/only-export-components */
import type { AppProps, AppType } from 'next/app'
import type { SongId } from '~pipra/types/branded'
import { ThemeProvider } from 'next-themes'
import { Geist } from 'next/font/google'
import { useEffect } from 'react'
import { LoginDialog } from '~pipra/components/LoginDialog'
import { MediaControlBar } from '~pipra/components/mediaControlBar'
import { NavBar } from '~pipra/components/navBar'
import { PipraNetworkConnector } from '~pipra/components/PipraNetworkConnector'
import { SideBar } from '~pipra/components/sideBar'
import { ScrollArea } from '~pipra/components/ui/scroll-area'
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <ThemeProvider defaultTheme="dark" attribute="class">
      <main className={geistSans.className}>
        <LoginDialog />
        <PipraNetworkConnector />
        <div
          className="grid h-screen w-screen gap-2 p-2"
          style={{
            gridTemplateColumns: 'auto 1fr',
            gridTemplateRows: 'auto 1fr auto',
          }}
        >
          <NavBar className="col-span-2 h-12" />
          <SideBar className="bg-[#121212] min-w-72 rounded-lg" />
          <ScrollArea className="bg-[#121212] rounded-lg">
            <Component {...pageProps} />
          </ScrollArea>
          <MediaControlBar className="col-span-2 h-[72px]" />
        </div>
      </main>
    </ThemeProvider>
  )
}

export default trpc.withTRPC(App)
