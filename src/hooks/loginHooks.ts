import type { PipraGlobalState, PipraSessionState } from '~pipra/lib/zustandStores';
import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState, usePipraSessionState } from '~pipra/lib/zustandStores';

export function createPipraGlobalStateHook<T extends keyof PipraGlobalState>(
  stateOrAction: T,
) {
  return () => usePipraGlobalState(state => state[stateOrAction]);
}

export function createPipraSessionStateHook<T extends keyof PipraSessionState>(
  stateOrAction: T,
) {
  return () => usePipraSessionState(state => state[stateOrAction]);
}

export const useLogout = createPipraGlobalStateHook('logout');

export const useAccessToken = createPipraGlobalStateHook('accessToken');

export const useIsAuthenticated = createPipraGlobalStateHook('isAuthenticated');

export const useRequestLogin = createPipraGlobalStateHook('requestLogin');

export const useInitializeClientInfo = createPipraSessionStateHook('initializeClientInfo');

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

export function useClientInfo() {
  const clientId = usePipraSessionState(state => state.clientId);
  const clientName = usePipraSessionState(state => state.clientName);

  return {
    clientId,
    clientName,
  };
}
