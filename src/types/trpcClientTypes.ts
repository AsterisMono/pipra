import type { trpc } from "~pipra/lib/trpc";

export type TrpcClient = ReturnType<typeof trpc.useUtils>['client'];
