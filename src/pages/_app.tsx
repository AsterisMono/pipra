/* eslint-disable react-refresh/only-export-components */
import type { AppProps, AppType } from 'next/app'
import { ThemeProvider } from 'next-themes'
import { Geist } from 'next/font/google'
import { useEffect } from 'react'
import { LoginDialog } from '~pipra/components/LoginDialog'
import { MediaControlBar } from '~pipra/components/mediaControlBar'
import { NavBar } from '~pipra/components/navBar'
import { PipraNetworkConnector } from '~pipra/components/PipraNetworkConnector'
import { PipraPlayer } from '~pipra/components/PipraPlayer'
import { Library } from '~pipra/components/sidePanels/library'
import { Queue } from '~pipra/components/sidePanels/queue'
import { ScrollArea } from '~pipra/components/ui/scroll-area'
import { Toaster } from '~pipra/components/ui/sonner'
import { useInitializeClientInfo } from '~pipra/hooks/loginHooks'
import { PlaybackActionsContext, PlaybackStateContext } from '~pipra/hooks/usePipraPlayer'
import { trpc } from '~pipra/lib/trpc'
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState'
import { useLocalPlaybackStateStore } from '~pipra/lib/zustandStores/playbackState'
import '~pipra/lib/i18n'
import '~pipra/styles/globals.css'

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
})

const App: AppType = ({ Component, pageProps }: AppProps) => {
  const initializeClientInfo = useInitializeClientInfo()

  useEffect(() => {
    initializeClientInfo()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const isRightPanelOpen = usePipraGlobalState(state => state.isRightPanelOpen)

  /**
   * Performance is very, very bad.
   * This causes the whole app to re-render every second.
   * TODO: Fix this.
   */
  const playbackStateStore = useLocalPlaybackStateStore()

  return (
    <ThemeProvider defaultTheme="dark" attribute="class">
      <PlaybackStateContext.Provider value={playbackStateStore}>
        <PlaybackActionsContext.Provider value={playbackStateStore}>
          <main className={geistSans.className}>
            <LoginDialog />
            <PipraNetworkConnector />
            <PipraPlayer />
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  top: '48px',
                },
              }}
            />
            <div
              className="grid h-screen w-screen gap-2 p-2"
              style={{
                gridTemplateColumns: 'auto 1fr auto',
                gridTemplateRows: '48px 1fr 72px',
              }}
            >
              <NavBar className="col-span-full" />
              <ScrollArea className="bg-[#121212] rounded-lg col-start-1 col-span-1 xl:w-[420px] lg:w-[280px]">
                <Library />
              </ScrollArea>
              <ScrollArea className="bg-[#121212] rounded-lg col-start-2">
                <Component {...pageProps} />
              </ScrollArea>
              {isRightPanelOpen && (
                <ScrollArea className="bg-[#121212] rounded-lg col-start-3 col-span-1 xl:w-[420px] lg:w-[280px]">
                  <Queue />
                </ScrollArea>
              )}
              <MediaControlBar className="col-span-full" />
            </div>
          </main>
        </PlaybackActionsContext.Provider>
      </PlaybackStateContext.Provider>
    </ThemeProvider>
  )
}

export default trpc.withTRPC(App)
