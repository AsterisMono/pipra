import * as trpcNext from '@trpc/server/adapters/next';
import { logger } from '~pipra/server/lib/logger';
import { createContext } from '~pipra/server/lib/trpc';
import { appRouter } from '~pipra/server/routers/_app';

// export API handler
// @link https://trpc.io/docs/v11/server/adapters
export default trpcNext.createNextApiHandler({
  router: appRouter,
  createContext,
  onError(opts) {
    logger.error(opts.error);
  },
});
