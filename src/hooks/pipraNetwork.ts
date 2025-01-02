import { createPipraGlobalStateHook } from '../lib/stateHooks';

export const usePipraNetworkStatus = createPipraGlobalStateHook('pipraNetworkStatus');

export const useSetPipraNetworkStatus = createPipraGlobalStateHook('setPipraNetworkStatus');
