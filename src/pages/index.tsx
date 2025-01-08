import Link from 'next/link';
import { Button } from '~pipra/components/ui/button';
import { H1 } from '~pipra/components/ui/typography';

export default function IndexPage() {
  return (
    <div className="py-8 px-12">
      <H1 className="mb-6">Welcome to Pipra</H1>
      <Button asChild>
        <Link href="/debug">
          Debug
        </Link>
      </Button>
    </div>
  );
}
