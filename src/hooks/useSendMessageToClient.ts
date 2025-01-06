import type { GeneralEventPayload } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import type { ClientId, EventId } from '~pipra/types/branded';
import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { useOutgoingMessageState } from '~pipra/lib/zustandStores/outgoingMessageState';

export function useSendMessageToClient() {
  const { register } = useOutgoingMessageState();
  const { mutateAsync } = trpc.pipraNetwork.sendMessageToClient.useMutation();

  const send = useCallback(async (
    clientId: ClientId,
    payload: GeneralEventPayload,
    onAck: (ackFromClient: ClientId, ackedEventId: EventId) => void,
    onError: (e: Error) => void,
  ) => {
    try {
      const { sentEventId } = await mutateAsync({
        toClientId: clientId,
        payload,
      });
      register(sentEventId);

      let timer: NodeJS.Timeout;
      const unsub = useOutgoingMessageState.subscribe((state) => {
        if (state.messages.has(sentEventId) && state.messages.get(sentEventId) === 'acked') {
          onAck(clientId, sentEventId);
          unsub();
          clearTimeout(timer);
        }
      });

      timer = setTimeout(() => {
        unsub();
        onError(new Error('Timeout'));
      }, 5000);
    }
    catch (e) {
      onError(e as Error);
    }
  }, [mutateAsync, register]);

  return send;
}
