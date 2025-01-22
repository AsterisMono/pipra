import type { GeneralEventPayload } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import type { EventId } from '~pipra/types/branded';
import { enableMapSet } from 'immer';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

enableMapSet();

export type Receipt = Extract<GeneralEventPayload, { type: 'ack' }>;

interface OutgoingMessageState {
  messages: Map<EventId, Receipt | null>

  register: (eventId: EventId) => void
  ack: (eventId: EventId, receipt: Receipt) => void
}

export const useOutgoingMessageState = create<OutgoingMessageState>()(
  immer(set => ({
    messages: new Map(),
    register: (eventId) => {
      set((state) => {
        state.messages.set(eventId, null);
      });
    },
    ack: (eventId, receipt) => {
      set((state) => {
        state.messages.set(eventId, receipt);
      });
    },
  })),
);
