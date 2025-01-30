import type { ButtonProps } from '~pipra/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Button } from '~pipra/components/ui/button';

interface LoadingButtonProps extends ButtonProps {
  isLoading: boolean
  children: React.ReactNode
}
export function LoadingButton({
  isLoading,
  children,
  ...props
}: LoadingButtonProps) {
  return (
    <Button type="submit" disabled={isLoading} {...props}>
      {isLoading ? <Loader2 className="animate-spin" /> : null}
      {children}
    </Button>
  );
}
