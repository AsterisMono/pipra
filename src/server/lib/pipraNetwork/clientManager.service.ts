import type { ClientId, UserId } from '~pipra/types/branded';
import { isNil, sortBy } from 'lodash-es';
import { CLIENT_DISCONNECT_GRACE_PERIOD_MS } from '~pipra/constants';
import { logger } from '~pipra/server/lib/logger';
import { closeEventChannel } from '~pipra/server/lib/pipraNetwork/eventChannel/eventChannel.service';
import { getServerPlaybackState, setServerPlaybackState } from '~pipra/server/lib/pipraNetwork/state.service';

/**
 * Should be serializable.
 *
 * -- "But does it scale?"
 */

export interface PipraClient {
  clientId: ClientId
  clientName: string
  userId: UserId
}

/**
 * Clients must keep subscribed to the 'general' topic to be considered active.
 * We keep track of active clients here
 */
const activeClients = new Map<ClientId, PipraClient>();

/**
 * defer the removals of disconnected clients
 * they might reconnect right back because of SSE heartbeats
 */
const deferredRemovals = new Map<ClientId, NodeJS.Timeout>();

export function onClientConnect(info: {
  clientId: ClientId
  clientName: string
  userId: UserId
}) {
  const { clientId, clientName, userId } = info;
  if (deferredRemovals.has(clientId)) {
    clearTimeout(deferredRemovals.get(clientId));
    deferredRemovals.delete(clientId);
    logger.info(`Client ${clientId} is back`);
    return;
  }
  const newClient = {
    clientId,
    clientName,
    userId,
  } satisfies PipraClient;
  if (!activeClients.has(clientId)) {
    logger.info(`Client ${clientId} connected to PipraNetwork`);
  }
  activeClients.set(clientId, newClient);
}

export function onClientDisconnect(userId: UserId, clientId: ClientId) {
  const isClientReallyActive = activeClients.has(clientId);
  if (!isClientReallyActive)
    return;
  const timer = setTimeout(() => {
    closeEventChannel(clientId);
    activeClients.delete(clientId);
    deferredRemovals.delete(clientId);

    const serverPlaybackState = getServerPlaybackState(userId);
    if (!isNil(serverPlaybackState) && serverPlaybackState.state.leadingClient?.clientId === clientId) {
      setServerPlaybackState(userId, {
        timestamp: new Date().getTime(),
        state: {
          ...serverPlaybackState.state,
          leadingClient: null,
          playState: serverPlaybackState.state.playState === 'stopped' ? 'stopped' : 'paused',
        },
        version: serverPlaybackState.version,
      });
    }

    logger.info(`Client ${clientId} disconnected from PipraNetwork`);
  }, CLIENT_DISCONNECT_GRACE_PERIOD_MS);
  deferredRemovals.set(clientId, timer);
  logger.info(
    `Client ${clientId} disconnected, queued for removal`,
  );
}

export function getActiveClientById(clientId: ClientId) {
  return activeClients.get(clientId);
}

export function getActiveClients() {
  return sortBy(Array.from(activeClients.values()), it => it.clientName);
}

export function getActiveClientsByUser(userId: UserId) {
  return getActiveClients().filter(client => client.userId === userId);
}
