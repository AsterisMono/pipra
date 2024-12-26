import { router } from '~pipra/server/lib/trpc';
import { eventChannelRouter } from '~pipra/server/routers/eventChannel/eventChannel.router';
import { musicRegistryRouter } from '~pipra/server/routers/musicRegistry/musicRegistry.router';
import { userRouter } from '~pipra/server/routers/user/user.router';

export const appRouter = router({
  user: userRouter,
  eventChannel: eventChannelRouter,
  musicRegistry: musicRegistryRouter,
});

export type AppRouter = typeof appRouter;
