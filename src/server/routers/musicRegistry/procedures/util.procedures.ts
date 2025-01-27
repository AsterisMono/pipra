import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';

export const purgeCache = protectedProcedure.mutation(async () => {
  await prisma.musicCache.deleteMany();
});
