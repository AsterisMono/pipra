import { useCallback } from 'react';
import { createPipraGlobalStateHook, createPipraSessionStateHook } from '~pipra/lib/stateHooks';
import { trpc } from '~pipra/lib/trpc';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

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
