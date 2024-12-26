import type { UserId } from '~pipra/types/branded';
import * as trpcNext from '@trpc/server/adapters/next';
import { isNil } from 'lodash-es';
import { logger } from '~pipra/server/lib/logger';
import prisma from '~pipra/server/lib/prisma';
import { appRouter } from '~pipra/server/routers/_app';

// export API handler
// @link https://trpc.io/docs/v11/server/adapters
export default trpcNext.createNextApiHandler({
  router: appRouter,
  createContext: async ({ req }) => {
    async function getSession() {
      if (req.headers.authorization) {
        const [, token] = req.headers.authorization.split(' ');
        const result = await prisma.accessToken.findUnique({
          where: {
            token,
          },
          select: {
            user: true,
          },
        });
        if (isNil(result))
          return { session: null };
        return {
          session: {
            user: {
              ...result.user,
              id: result.user.id as UserId,
            },
          },
        };
      }
      else {
        return { session: null };
      }
    }
    return {
      ...(await getSession()),
    };
  },
  onError(opts) {
    logger.error(opts.error);
  },
});
