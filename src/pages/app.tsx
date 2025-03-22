import type { AppProps, AppType } from 'next/app';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { Suspense, useEffect } from 'react';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { ErrorDialog } from '~pipra/components/dialogs/ErrorDialog';
import { LoginDialog } from '~pipra/components/dialogs/LoginDialog';
import { DummyPlayer } from '~pipra/components/headless/DummyPlayer';
import { PipraNetworkConnector } from '~pipra/components/headless/PipraNetworkConnector';
import { PipraPlayer } from '~pipra/components/headless/PipraPlayer';
import { SongDndContext } from '~pipra/components/headless/SongDndContext';
import { MediaControlBar } from '~pipra/components/mediaControlBar';
import { NavBar } from '~pipra/components/navBar';
import { LibraryPanel } from '~pipra/components/sidePanels/library';
import { Queue } from '~pipra/components/sidePanels/queue';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { Toaster } from '~pipra/components/ui/sonner';
import { geistSans } from '~pipra/lib/fonts';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';
import '~pipra/lib/i18n';

function fallbackRender({ error, resetErrorBoundary }: FallbackProps) {
  const isUnauthorized = error.message === 'UNAUTHORIZED';

  if (isUnauthorized) {
    return (
      <LoginDialog onLoggedIn={resetErrorBoundary} />
    );
  }

  return (
    <ErrorDialog error={error} />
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
      <Toaster
        position="top-right"
        toastOptions={{ style: { top: '48px' } }}
      />
      <QueryErrorResetBoundary>
        {({ reset }) => (
          <ErrorBoundary fallbackRender={fallbackRender} onReset={reset}>
            <PipraNetworkConnector />
            {isLeadingClient ? <PipraPlayer /> : <DummyPlayer />}
            <SongDndContext>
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
                    /**
                     * This is needed because there's a suspended hook call in Queue.
                     *
                     * If we don't wrap Queue with a suspense boundary,
                     * it will cause the whole App to suspend
                     * and (frankly I don't know why) freeze the app in the process.
                     *
                     * TODO: Make a Queue skeleton!
                     */
                    <Suspense>
                      <Queue className="bg-[#121212] rounded-lg col-start-3 col-span-1 xl:w-[420px] lg:w-[280px]" />
                    </Suspense>
                  )}
                  <MediaControlBar className="col-span-full" />
                </div>
              </main>
            </SongDndContext>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </ThemeProvider>
  );
};

export default App;
