import { syncRegistry } from '~pipra/server/lib/musicRegistry';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';
import { getSongs, purgeCache } from '~pipra/server/routers/musicRegistry/musicRegistry.procedures';

export const musicRegistryRouter = router({
  syncRegistry: protectedProcedure.mutation(syncRegistry),
  getSongs,
  purgeCache,
});
