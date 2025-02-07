import type { AppProps, AppType } from 'next/app';
import type { SongDraggableData } from '~pipra/components/mainPanel/songList/songRowRenderer';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors } from '@dnd-kit/core';
import { QueryErrorResetBoundary } from '@tanstack/react-query';
import { ThemeProvider } from 'next-themes';
import { useEffect, useState } from 'react';
import { ErrorBoundary, type FallbackProps } from 'react-error-boundary';
import { ErrorDialog } from '~pipra/components/dialogs/ErrorDialog';
import { LoginDialog } from '~pipra/components/dialogs/LoginDialog';
import { DummyPlayer } from '~pipra/components/headless/DummyPlayer';
import { PipraNetworkConnector } from '~pipra/components/headless/PipraNetworkConnector';
import { PipraPlayer } from '~pipra/components/headless/PipraPlayer';
import { MediaControlBar } from '~pipra/components/mediaControlBar';
import { NavBar } from '~pipra/components/navBar';
import { LibraryPanel } from '~pipra/components/sidePanels/library';
import { Queue } from '~pipra/components/sidePanels/queue';
import { ScrollArea } from '~pipra/components/ui/scroll-area';
import { Toaster } from '~pipra/components/ui/sonner';
import { snapTopLeftToCursor } from '~pipra/lib/dndModifiers/snapTopLeftToCursor';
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

  const [draggingSongs, setDraggingSongs] = useState<SongOutput[]>([]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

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
            <DndContext
              sensors={sensors}
              onDragStart={(e) => {
                setDraggingSongs((e.active.data.current as SongDraggableData | undefined)?.songs ?? []);
              }}
              onDragEnd={() => setDraggingSongs([])}
              collisionDetection={pointerWithin}
            >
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
              <DragOverlay modifiers={[snapTopLeftToCursor]} dropAnimation={null}>
                {draggingSongs.length > 0
                && (
                  <div
                    className="flex flex-row"
                  >
                    <div className="cursor-copy h-8 w-8" />
                    <div className="bg-muted rounded-md opacity-90 select-none px-2 py-1 mt-4 whitespace-normal max-w-64 break-words">
                      {draggingSongs.length === 1 ? draggingSongs[0].title : `${draggingSongs.length} items`}
                    </div>
                  </div>
                )}
              </DragOverlay>
            </DndContext>
          </ErrorBoundary>
        )}
      </QueryErrorResetBoundary>
    </ThemeProvider>
  );
};

export default App;
