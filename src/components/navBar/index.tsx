import { Bird } from 'lucide-react';
import Link from 'next/link';
import { cn } from '~pipra/lib/utils';

export function NavBar({
  className,
}: {
  className?: string
}) {
  return (
    <div className={cn('flex flex-row items-center justify-between px-4 h-[48px]', className)}>
      <Link href="/" className="flex flex-row items-center gap-2">
        <Bird size={32} />
      </Link>
      <span className="text-2xl font-bold">Pipra</span>
    </div>
  );
}
