import { Music, Play } from 'lucide-react';
import { Avatar, AvatarImage } from '~pipra/components/ui/avatar';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { cn } from '~pipra/lib/utils';

export function MusicItem({ className, ref, title, subTitle, avatarSrc, onAvatarClicked, onClicked, ...props }: {
  className?: string
  ref?: React.Ref<HTMLDivElement>
  title: string
  subTitle: string
  avatarSrc?: string
  onAvatarClicked?: (e: React.MouseEvent<HTMLElement>) => void
  onClicked?: (e: React.MouseEvent<HTMLElement>) => void
}) {
  return (
    <div className={cn('flex flex-row items-center gap-4 select-none min-w-0', className)} onClick={onClicked} ref={ref} {...props}>
      <Avatar className="h-12 w-12 flex-shrink-0 relative cursor-pointer" onClick={onAvatarClicked}>
        <AvatarImage src={avatarSrc} />
        <Music className="bg-muted h-full w-full p-[14px]" />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/container:opacity-100 flex items-center justify-center">
          <Play className="w-6 h-6 text-white" />
        </div>
      </Avatar>
      <div className="flex-1 min-w-0 flex flex-col">
        <div className="text-base truncate">{title}</div>
        <div className="text-sm text-muted-foreground truncate">{subTitle}</div>
      </div>
    </div>
  );
}

export function MusicItemSkeleton({ className, ref }: { className?: string, ref?: React.Ref<HTMLDivElement> }) {
  return (
    <div className={cn('flex flex-row items-center gap-4 select-none', className)} ref={ref}>
      <Skeleton className="h-12 w-12 rounded-sm" />
      <div className="flex-1 flex flex-col gap-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-12" />
      </div>
    </div>
  );
}
