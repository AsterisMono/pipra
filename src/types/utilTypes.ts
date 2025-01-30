import type { trpc } from '~pipra/lib/trpc';
import type { Uuid } from '~pipra/types/branded';

export type TrpcClient = ReturnType<typeof trpc.useUtils>['client'];

export interface PrismaPagination<T extends Uuid> {
  limit: number
  cursor?: T
}
