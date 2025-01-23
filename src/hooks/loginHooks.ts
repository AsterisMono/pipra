import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

export function useLogin() {
  const loginReducer = usePipraGlobalState(state => state.login);
  const utils = trpc.useUtils();
  const loginMutation = trpc.user.login.useMutation();

  const login = useCallback(
    (userName: string, password: string) => {
      loginMutation.mutate(
        { userName, password },
        {
          onSuccess: ({ accessToken }) => {
            loginReducer(accessToken);
            setTimeout(() => utils.invalidate());
          },
        },
      );
    },
    [loginMutation, loginReducer, utils],
  );

  return {
    login,
    isLoggingIn: loginMutation.isPending,
  };
}
