import { router } from '~pipra/server/lib/trpc';
import { musicRegistryRouter } from '~pipra/server/routers/musicRegistry/musicRegistry.router';
import { pipraNetworkRouter } from '~pipra/server/routers/pipraNetwork/pipraNetwork.router';
import { userRouter } from '~pipra/server/routers/user/user.router';

export const appRouter = router({
  user: userRouter,
  pipraNetwork: pipraNetworkRouter,
  musicRegistry: musicRegistryRouter,
});

export type AppRouter = typeof appRouter;
