import type { ClientId, UserId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { z } from 'zod';
import { SerializablePlaybackStateSchema } from '~pipra/lib/zustandStores/playbackState/schema';
import { logger } from '~pipra/server/lib/logger';
import { getActiveClientById, getActiveClientsByUser } from '~pipra/server/lib/pipraNetwork/clientManager.service';
import { sendEvent } from '~pipra/server/lib/pipraNetwork/eventChannel/eventChannel.service';

export const ServerPlaybackStateSchema = z.object({
  timestamp: z.number(),
  state: SerializablePlaybackStateSchema,
  version: z.number().optional(),
});

type ServerPlaybackState = z.infer<typeof ServerPlaybackStateSchema>;

const stateMap = new Map<UserId, ServerPlaybackState>();

function invalidateClientPlaybackState(clientId: ClientId) {
  const client = getActiveClientById(clientId);
  client && sendEvent(client.clientId, 'general', { type: 'invalidatePlaybackState' });
}

export function getServerPlaybackState(userId: UserId): ServerPlaybackState {
  const currentServerState = stateMap.get(userId);
  if (currentServerState) {
    return currentServerState;
  }
  else {
    const blank: ServerPlaybackState = {
      timestamp: new Date().getTime(),
      state: SerializablePlaybackStateSchema.parse({}),
      version: 0,
    };
    stateMap.set(userId, blank);
    return blank;
  }
}

export function setServerPlaybackState(userId: UserId, state: ServerPlaybackState, fromClientId?: ClientId) {
  const currentState = stateMap.get(userId);

  const rejectAndInvalidate = (reason: string, fromClientId?: ClientId) => {
    logger.warn(`Rejecting outdated state from ${fromClientId}: ${reason}`);
    fromClientId && invalidateClientPlaybackState(fromClientId);
  };

  if (!isNil(currentState) && currentState.timestamp > state.timestamp) {
    rejectAndInvalidate(`outdated at ${new Date(state.timestamp)}`, fromClientId);
    return;
  }

  const newLeadingClient = state.state.leadingClient;
  const userActiveClients = getActiveClientsByUser(userId);
  if (!isNil(newLeadingClient) && !userActiveClients.map(it => it.clientId).includes(newLeadingClient.clientId)) {
    rejectAndInvalidate(`leading client doesn't exist anymore`, fromClientId);
    return;
  }

  stateMap.set(userId, state);
  const clientsToNotify = getActiveClientsByUser(userId).map(it => it.clientId).filter(it => it !== fromClientId);
  clientsToNotify.forEach(invalidateClientPlaybackState);
}

export function deleteServerPlaybackState(userId: UserId) {
  stateMap.delete(userId);
}
