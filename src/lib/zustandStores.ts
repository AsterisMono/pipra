import type { PipraNetworkStatus } from '~pipra/components/PipraNetworkConnector';
import { isNil } from 'lodash-es';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export interface PipraGlobalState {
  accessToken: string | undefined
  isAuthenticated: boolean
  pipraNetworkStatus: PipraNetworkStatus

  login: (accessToken: string) => void
  logout: () => void
  requestLogin: () => void
  setPipraNetworkStatus: (status: PipraNetworkStatus) => void
}

export const usePipraGlobalState = create<PipraGlobalState>()(
  persist(
    immer(set => ({
      accessToken: undefined,
      isAuthenticated: true,
      pipraNetworkStatus: 'inactive',

      login: accessToken =>
        set((state) => {
          state.accessToken = accessToken;
          state.isAuthenticated = true;
        }),
      logout: () =>
        set((state) => {
          state.accessToken = undefined;
          state.isAuthenticated = false;
        }),
      requestLogin: () =>
        set((state) => {
          state.isAuthenticated = false;
        }),
      setPipraNetworkStatus: (status: PipraNetworkStatus) =>
        set((state) => {
          state.pipraNetworkStatus = status;
        }),
    })),
    { name: 'pipra-global' },
  ),
);

export interface PipraSessionState {
  clientId: string | undefined
  clientName: string

  initializeClientInfo: () => void
}

export const usePipraSessionState = create<PipraSessionState>()(
  persist(
    immer(set => ({
      clientId: undefined,
      clientName: 'Pipra Web',

      initializeClientInfo: () => set((state) => {
        if (!isNil(state.clientId))
          return;
        const uuid = crypto.randomUUID();
        state.clientId = uuid;
        state.clientName = `Pipra Web ${uuid.slice(0, 4)}`;
      }),
    })),
    { name: 'pipra-session', storage: createJSONStorage(() => sessionStorage) },
  ),
);
