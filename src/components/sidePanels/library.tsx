import { cn } from '~pipra/lib/utils';

export function Library({
  className,
}: {
  className?: string
}) {
  return (
    <div className={cn(className)}>
      Library
    </div>
  );
}
