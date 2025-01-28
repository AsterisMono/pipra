import { syncRegistry } from '~pipra/server/lib/musicRegistry/registryOperations.service';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';

export const purgeCacheProcedure = protectedProcedure.mutation(async () => {
  await prisma.musicCache.deleteMany();
});

export const syncRegistryProcedure = protectedProcedure.mutation(opts => syncRegistry(opts.ctx.clientId));
