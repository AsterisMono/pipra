import type { ClientId, EventId, UserId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import { SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import { logger } from '~pipra/server/lib/logger';
import { getActiveClientsByUser } from '~pipra/server/lib/pipraNetwork/clientManager';
import { sendEvent } from '~pipra/server/lib/pipraNetwork/eventChannel';

export const ServerPlaybackStateSchema = z.object({
  timestamp: z.number(),
  state: SerializablePlaybackStateSchema,
});

type ServerPlaybackState = z.infer<typeof ServerPlaybackStateSchema>;

const stateMap = new Map<UserId, ServerPlaybackState>();

export function getState(userId: UserId) {
  return stateMap.get(userId);
}

export function setState(fromClientId: ClientId, userId: UserId, state: ServerPlaybackState) {
  const currentState = stateMap.get(userId);
  if (!isNil(currentState) && currentState.timestamp > state.timestamp) {
    logger.warn(`Rejecting outdated state from ${fromClientId} at ${new Date(state.timestamp)}`);
    return;
  }

  stateMap.set(userId, state);
  const clientsToNotify = getActiveClientsByUser(userId).filter(it => it.clientId !== fromClientId);
  clientsToNotify.forEach(client => sendEvent(client.clientId, 'general', {
    id: uuidv4() as EventId,
    payload: {
      type: 'invalidatePlaybackState',
    },
  }));
}

export function deleteState(userId: UserId) {
  stateMap.delete(userId);
}
