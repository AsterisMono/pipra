import { type PipraGlobalState, type PipraSessionState, usePipraGlobalState, usePipraSessionState } from '~pipra/lib/zustandStores';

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
