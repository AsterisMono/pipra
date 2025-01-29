import { AudioLines, ListMusic, Maximize2, MonitorSpeaker, Volume2, VolumeX } from 'lucide-react';
import { Button } from '~pipra/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '~pipra/components/ui/popover';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { Slider } from '~pipra/components/ui/slider';
import { Toggle } from '~pipra/components/ui/toggle';
import { P } from '~pipra/components/ui/typography';
import { geistMono } from '~pipra/lib/fonts';
import { trpc } from '~pipra/lib/trpc';
import { cn } from '~pipra/lib/utils';
import { withStates } from '~pipra/lib/withStates';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

function VolumeSlider({ className }: { className?: string }) {
  const volume = usePipraPlaybackState(state => state.volume);
  const setVolume = usePipraPlaybackState(state => state.setVolume);

  return (
    <div className={cn('flex flex-row gap-2 w-32 items-center', className)}>
      {volume === 0 ? <VolumeX /> : <Volume2 />}
      <Slider
        defaultValue={[1]}
        value={[volume]}
        onValueChange={([value]) => setVolume(value)}
        max={1}
        min={0}
        step={0.01}
      />
    </div>
  );
}

const RemotePlayPopover = withStates({
  Success: () => {
    const [activeClients] = trpc.pipraNetwork.getMyActiveClients.useSuspenseQuery();
    const thisClientId = usePipraSessionState(state => state.clientId);
    const setLeadingClient = usePipraPlaybackState(state => state.setLeadingClient);
    const leadingClient = usePipraPlaybackState(state => state.leadingClient);

    return (
      <div className={`flex flex-col gap-2 ${geistMono.className}`}>
        {activeClients.map(client => (
          <Button
            key={client.clientId}
            variant="outline"
            onClick={() => setLeadingClient(client)}
            className="flex justify-center"
          >
            {(leadingClient?.clientId === client.clientId) && <AudioLines />}
            {client.clientId === thisClientId ? `${client.clientName} (Self)` : client.clientName}
          </Button>
        ))}
      </div>
    );
  },
  Pending: (
    <div className="flex flex-col gap-2">
      <Skeleton className="w-full h-8" />
      <Skeleton className="w-full h-8" />
    </div>
  ),
});

export function VolumeControlTray() {
  const toggleRightPanel = usePipraGlobalState(state => state.toggleRightPanel);
  const isRightPanelOpen = usePipraGlobalState(state => state.isRightPanelOpen);
  return (
    <div className="flex flex-row items-center justify-end gap-2">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon">
            <MonitorSpeaker />
          </Button>
        </PopoverTrigger>
        <PopoverContent>
          <P className="text-sm font-bold mb-2">Play on</P>
          <RemotePlayPopover />
        </PopoverContent>
      </Popover>
      <Toggle onClick={toggleRightPanel} pressed={isRightPanelOpen}>
        <ListMusic size={24} />
      </Toggle>
      <VolumeSlider className="ml-1" />
      <Button variant="ghost" size="icon">
        <Maximize2 />
      </Button>
    </div>
  );
}
