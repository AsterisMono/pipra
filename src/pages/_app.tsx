/* eslint-disable react-refresh/only-export-components */
import type { AppProps, AppType } from 'next/app';
import { ThemeProvider } from 'next-themes';
import { Geist } from 'next/font/google';
import { useEffect } from 'react';
import { LoginDialog } from '~pipra/components/LoginDialog';
import { MediaControlBar } from '~pipra/components/mediaControlBar';
import { NavBar } from '~pipra/components/navBar';
import { PipraNetworkConnector } from '~pipra/components/PipraNetworkConnector';
import { PipraPlayer } from '~pipra/components/pipraPlayer';
import { DummyPlayer } from '~pipra/components/pipraPlayer/dummyPlayer';
import { LibraryPanel } from '~pipra/components/sidePanels/library';
import { Queue } from '~pipra/components/sidePanels/queue';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { Toaster } from '~pipra/components/ui/sonner';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';
import '~pipra/lib/i18n';
import '~pipra/styles/globals.css';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const App: AppType = ({ Component, pageProps }: AppProps) => {
  const initializeClientInfo = usePipraSessionState(state => state.initializeClientInfo);

  useEffect(() => {
    initializeClientInfo();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isRightPanelOpen = usePipraGlobalState(state => state.isRightPanelOpen);
  const clientId = usePipraSessionState(state => state.clientId);
  const leadingClient = usePipraPlaybackState(state => state.leadingClient);

  const isLeadingClient = leadingClient?.clientId === clientId;

  return (
    <ThemeProvider defaultTheme="dark" attribute="class">
      <LoginDialog />
      <PipraNetworkConnector />
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            top: '48px',
          },
        }}
      />
      {isLeadingClient ? <PipraPlayer /> : <DummyPlayer />}
      <main className={geistSans.className}>
        <div
          className="grid h-screen w-screen gap-2 p-2"
          style={{
            gridTemplateColumns: 'auto 1fr auto',
            gridTemplateRows: 'auto 1fr auto',
          }}
        >
          <NavBar className="col-span-full" />
          <ScrollArea className="bg-[#121212] rounded-lg col-start-1 col-span-1 xl:w-[420px] lg:w-[280px]">
            <LibraryPanel />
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
    </ThemeProvider>
  );
};

export default trpc.withTRPC(App);
