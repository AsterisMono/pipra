import { cva, type VariantProps } from 'class-variance-authority';

import * as React from 'react';
import { cn } from '~pipra/lib/utils';

const badgeVariants = cva(
  'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-transparent bg-primary text-primary-foreground shadow hover:bg-primary/80',
        secondary:
          'border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80',
        destructive:
          'border-transparent bg-destructive text-destructive-foreground shadow hover:bg-destructive/80',
        outline: 'text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

const badgeButtonVariants = cva(
  'inline-flex items-center transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 px-3 py-[6px] rounded-3xl font-normal text-sm cursor-pointer select-none',
  {
    variants: {
      variant: {
        default: 'bg-muted hover:bg-muted/80',
        selected: 'bg-foreground text-background hover:bg-foreground/80',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
  VariantProps<typeof badgeVariants> { }

export interface BadgeButtonProps
  extends React.HTMLAttributes<HTMLDivElement> {
  selected: boolean
}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

function BadgeButton({ className, selected, ...props }: BadgeButtonProps) {
  return (
    <div className={cn(badgeButtonVariants({ variant: selected ? 'selected' : 'default' }), className)} {...props} />
  );
}

export { Badge, BadgeButton };
