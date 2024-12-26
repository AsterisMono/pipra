import { syncRegistry } from '~pipra/server/lib/musicRegistry';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';

export const musicRegistryRouter = router({
  syncRegistry: protectedProcedure.mutation(syncRegistry),
});
