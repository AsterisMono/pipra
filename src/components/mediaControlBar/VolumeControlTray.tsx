import { ListMusic, Volume2, VolumeX } from 'lucide-react';
import { Slider } from '~pipra/components/ui/slider';
import { Toggle } from '~pipra/components/ui/toggle';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

function VolumeSlider() {
  const volume = usePipraPlaybackState(state => state.volume);
  const setVolume = usePipraPlaybackState(state => state.setVolume);

  return (
    <div className="flex flex-row gap-2 w-32 items-center">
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

export function VolumeControlTray() {
  const toggleRightPanel = usePipraGlobalState(state => state.toggleRightPanel);
  const isRightPanelOpen = usePipraGlobalState(state => state.isRightPanelOpen);
  return (
    <div className="flex flex-row items-center justify-end gap-2">
      <Toggle onClick={toggleRightPanel} pressed={isRightPanelOpen}>
        <ListMusic size={24} />
      </Toggle>
      <VolumeSlider />
    </div>
  );
}
