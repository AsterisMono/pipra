import { usePathname } from 'next/navigation';

export function useIsLinkActive(href: string) {
  const pathname = usePathname();
  return pathname === href;
}
