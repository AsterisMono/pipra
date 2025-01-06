import type { EventId } from '~pipra/types/branded';
import { enableMapSet } from 'immer';
import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

enableMapSet();

type MessageStatus = 'pending' | 'acked';

interface OutgoingMessageState {
  messages: Map<EventId, MessageStatus>

  register: (eventId: EventId) => void
  ack: (eventId: EventId) => void
}

export const useOutgoingMessageState = create<OutgoingMessageState>()(
  immer(set => ({
    messages: new Map(),
    register: (eventId) => {
      set((state) => {
        state.messages.set(eventId, 'pending');
      });
    },
    ack: (eventId) => {
      set((state) => {
        state.messages.set(eventId, 'acked');
      });
    },
  })),
);
