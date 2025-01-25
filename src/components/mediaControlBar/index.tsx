import { AudioSeeker } from '~pipra/components/mediaControlBar/AudioSeeker';
import { ContentInfo } from '~pipra/components/mediaControlBar/ContentInfo';
import { PlayControlButton } from '~pipra/components/mediaControlBar/PlayControlButton';
import { RemotePlayIndicator } from '~pipra/components/mediaControlBar/remotePlayIndicator';
import { VolumeControlTray } from '~pipra/components/mediaControlBar/VolumeControlTray';
import { useNowPlayingSong } from '~pipra/hooks/pipraPlayerHooks';
import { cn } from '~pipra/lib/utils';

export function MediaControlBar({ className }: { className?: string }) {
  const nowPlaying = useNowPlayingSong() ?? null;

  return (
    <div className={cn('flex flex-col', className)}>
      <div className="px-4 flex flex-row items-center justify-between h-[72px]">
        <div className="w-[30%]">
          <ContentInfo nowPlaying={nowPlaying} />
        </div>
        <div className="max-w-[720px] w-[40%] flex flex-col gap-2">
          <PlayControlButton />
          <AudioSeeker nowPlaying={nowPlaying} />
        </div>
        <div className="w-[30%]">
          <VolumeControlTray />
        </div>
      </div>
      <RemotePlayIndicator />
    </div>
  );
}
