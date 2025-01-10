import { router } from '~pipra/server/lib/trpc';
import {
  loginProcedure,
  userInfoProcedure,
} from '~pipra/server/routers/user/user.procedures';

export const userRouter = router({
  login: loginProcedure,
  userInfo: userInfoProcedure,
});
