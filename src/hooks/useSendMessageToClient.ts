import type { Receipt } from '~pipra/lib/zustandStores/outgoingMessageState';
import type { GeneralEventPayload } from '~pipra/server/lib/pipraNetwork/eventSchemas';
import type { ClientId } from '~pipra/types/branded';
import { createErr, createOk, type Result } from 'option-t/plain_result';
import { useCallback } from 'react';
import { trpc } from '~pipra/lib/trpc';
import { useOutgoingMessageState } from '~pipra/lib/zustandStores/outgoingMessageState';

export function useSendMessageToClient() {
  const { register } = useOutgoingMessageState();
  const { mutateAsync } = trpc.pipraNetwork.sendMessageToClient.useMutation();

  const send = useCallback(async (
    clientId: ClientId,
    payload: GeneralEventPayload,
  ): Promise<Result<Receipt, 'timeout' | Error>> => {
    try {
      const { sentEventId } = await mutateAsync({
        toClientId: clientId,
        payload,
      });
      register(sentEventId);

      let timer: NodeJS.Timeout;
      let unsub: () => void;
      const ackPromise = new Promise<Receipt>((resolve) => {
        unsub = useOutgoingMessageState.subscribe((state) => {
          const receipt = state.messages.get(sentEventId);
          if (receipt) {
            unsub();
            clearTimeout(timer);
            resolve(receipt);
          }
        });
      });

      const timerPromise = new Promise<null>((resolve) => {
        timer = setTimeout(() => {
          unsub();
          resolve(null);
        }, 5000);
      });

      const result = await Promise.race([ackPromise, timerPromise]);
      if (result === null) {
        return createErr('timeout');
      }
      return createOk(result);
    }
    catch (e) {
      return createErr(e as Error);
    }
  }, [mutateAsync, register]);

  return send;
}
