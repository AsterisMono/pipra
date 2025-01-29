import type { AppProps, AppType } from 'next/app';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Geist } from 'next/font/google';
import { useEffect } from 'react';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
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
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';
import '~pipra/lib/i18n';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

function fallbackRender({ error, resetErrorBoundary }: FallbackProps) {
  const isUnauthorized = error.message === 'UNAUTHORIZED';

  if (isUnauthorized) {
    return <LoginDialog onLoggedIn={resetErrorBoundary} />;
  }

  return (
    <div role="alert">
      <p>Something went wrong:</p>
      <pre style={{ color: 'red' }}>{error.message}</pre>
    </div>
  );
}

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
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary fallbackRender={fallbackRender} onReset={reset}>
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
                <LibraryPanel className="bg-[#121212] rounded-lg col-start-1 col-span-1 xl:w-[420px] lg:w-[280px]" />
                <ScrollArea className="bg-[#121212] rounded-lg col-start-2">
                  <Component {...pageProps} />
                </ScrollArea>
                {isRightPanelOpen && (
                  <Queue className="bg-[#121212] rounded-lg col-start-3 col-span-1 xl:w-[420px] lg:w-[280px]" />
                )}
                <MediaControlBar className="col-span-full" />
              </div>
            </main>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </ThemeProvider>
  );
};

export default App;
