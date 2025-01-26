import * as SliderPrimitive from '@radix-ui/react-slider';
import * as React from 'react';

import { cn } from '~pipra/lib/utils';

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
    onThumbDrag?: (isDragging: boolean) => void
    bufferedPercentage?: number
    isWaiting?: boolean
    isErrored?: boolean
  }
>(({ className, onThumbDrag, bufferedPercentage, isWaiting, isErrored, ...props }, ref) => {
        return (
          <SliderPrimitive.Root
            ref={ref}
            className={cn(
              'relative flex w-full touch-none select-none items-center cursor-pointer group',
              isWaiting && 'animate-pulse',
              className,
            )}
            {...props}
          >
            <SliderPrimitive.Track
              className={cn('relative h-1 w-full grow overflow-hidden rounded-full', isErrored ? 'bg-red-500' : 'bg-primary/20')}
              onPointerDown={() => onThumbDrag?.(true)}
              onPointerUp={() => onThumbDrag?.(true)}
            >
              {
                bufferedPercentage
                && <SliderPrimitive.Range className={cn('absolute h-full bg-primary/15 rounded-full group-hover:rounded-none')} style={{ width: `${bufferedPercentage}%` }} />
              }
              <SliderPrimitive.Range className={cn('absolute h-full bg-primary rounded-full group-hover:rounded-none')} />
            </SliderPrimitive.Track>
            <SliderPrimitive.Thumb
              className={cn(
                'block h-3 w-3 rounded-full border border-primary/50 bg-foreground shadow focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 opacity-0 group-hover:opacity-100',
              )}
              onPointerDown={() => onThumbDrag?.(true)}
              onPointerUp={() => onThumbDrag?.(false)}
            />
          </SliderPrimitive.Root>
        );
      },
      );
Slider.displayName = SliderPrimitive.Root.displayName;

export { Slider };
