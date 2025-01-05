import { type PipraGlobalState, usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { type PipraSessionState, usePipraSessionState } from './zustandStores/sessionState';

/**
 * DO NOT USE THIS
 * @deprecated use zustand directly instead
 */
export function createPipraGlobalStateHook<T extends keyof PipraGlobalState>(
  stateOrAction: T,
) {
  return () => usePipraGlobalState(state => state[stateOrAction]);
}

/**
 * DO NOT USE THIS
 * @deprecated use zustand directly instead
 */
export function createPipraSessionStateHook<T extends keyof PipraSessionState>(
  stateOrAction: T,
) {
  return () => usePipraSessionState(state => state[stateOrAction]);
}
