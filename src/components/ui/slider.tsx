import * as SliderPrimitive from '@radix-ui/react-slider';
import * as React from 'react';

import { cn } from '~pipra/lib/utils';

const Slider = React.forwardRef<
  React.ElementRef<typeof SliderPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root> & {
    onThumbDrag?: (isDragging: boolean) => void
  }
>(({ className, onThumbDrag, ...props }, ref) => {
        const [isMouseOver, setIsMouseOver] = React.useState(false);
        return (
          <SliderPrimitive.Root
            ref={ref}
            className={cn(
              'relative flex w-full touch-none select-none items-center cursor-pointer',
              className,
            )}
            {...props}
            onPointerOver={() => setIsMouseOver(true)}
            onPointerLeave={() => setIsMouseOver(false)}
          >
            <SliderPrimitive.Track className="relative h-1 w-full grow overflow-hidden rounded-full bg-primary/20">
              <SliderPrimitive.Range className={cn('absolute h-full bg-primary', isMouseOver ? '' : 'rounded-full')} />
            </SliderPrimitive.Track>
            <SliderPrimitive.Thumb
              className={cn(
                'block h-3 w-3 rounded-full border border-primary/50 bg-foreground shadow focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50',
                isMouseOver ? 'opacity-100' : 'opacity-0',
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
