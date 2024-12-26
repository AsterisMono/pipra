import { router } from '~pipra/server/lib/trpc';
import {
  getActiveClientProcedure,
  loginProcedure,
  userInfoProcedure,
} from '~pipra/server/routers/user/user.procedures';

export const userRouter = router({
  login: loginProcedure,
  userInfo: userInfoProcedure,
  getActiveClient: getActiveClientProcedure,
});
