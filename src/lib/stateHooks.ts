import { type PipraGlobalState, usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { type PipraSessionState, usePipraSessionState } from './zustandStores/sessionState';

export function createPipraGlobalStateHook<T extends keyof PipraGlobalState>(
  stateOrAction: T,
) {
  return () => usePipraGlobalState(state => state[stateOrAction]);
}

export function createPipraSessionStateHook<T extends keyof PipraSessionState>(
  stateOrAction: T,
) {
  return () => usePipraSessionState(state => state[stateOrAction]);
}
