import { syncRegistry } from '~pipra/server/lib/musicRegistry';
import { protectedProcedure, router } from '~pipra/server/lib/trpc';
import { getSong, purgeCache, querySongs } from '~pipra/server/routers/musicRegistry/musicRegistry.procedures';

export const musicRegistryRouter = router({
  syncRegistry: protectedProcedure.mutation(opts => syncRegistry(opts.ctx.clientId)),
  getSong,
  querySongs,
  purgeCache,
});
