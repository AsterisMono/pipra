import type { ClientId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

export interface PipraSessionState {
  clientId: ClientId | undefined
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
        const uuid = uuidv4() as ClientId;
        state.clientId = uuid;
        state.clientName = `Pipra Web ${uuid.slice(0, 4)}`;
      }),
    })),
    { name: 'pipra-session', storage: createJSONStorage(() => sessionStorage) },
  ),
);
