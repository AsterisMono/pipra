import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';

export function useLogin({ onLoggedIn }: { onLoggedIn: () => void }) {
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
            utils.invalidate();
            onLoggedIn();
          },
        },
      );
    },
    [loginMutation, loginReducer, onLoggedIn, utils],
  );

  return {
    login,
    isLoggingIn: loginMutation.isPending,
  };
}
