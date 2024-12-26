import { createPipraGlobalStateHook } from '~pipra/hooks/loginHooks';

export const usePipraNetworkStatus = createPipraGlobalStateHook('pipraNetworkStatus');

export const useSetPipraNetworkStatus = createPipraGlobalStateHook('setPipraNetworkStatus');
