import type { PipraNetworkStatus } from '~pipra/components/PipraNetworkConnector';
import type { ClientId } from '~pipra/types/branded';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export interface PipraGlobalState {
  /**
   * Pipra Network
   */
  accessToken: string | undefined
  isAuthenticated: boolean
  pipraNetworkStatus: PipraNetworkStatus
  controllingClientId: ClientId | 'local'

  /**
   * UI States
   */
  isRightPanelOpen: boolean

  login: (accessToken: string) => void
  logout: () => void
  requestLogin: () => void
  setPipraNetworkStatus: (status: PipraNetworkStatus) => void
  toggleRightPanel: () => void
}

export const usePipraGlobalState = create<PipraGlobalState>()(
  persist(
    immer(set => ({
      accessToken: undefined,
      isAuthenticated: true,
      pipraNetworkStatus: 'inactive',
      controllingClientId: 'local',
      isRightPanelOpen: false,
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
      toggleRightPanel: () =>
        set((state) => {
          state.isRightPanelOpen = !state.isRightPanelOpen;
        }),
    })),
    { name: 'pipra-global' },
  ),
);
