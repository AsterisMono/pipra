/* eslint-disable node/prefer-global/process */
import type { PipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import type { PipraSessionState } from '~pipra/lib/zustandStores/sessionState';
import type { AppRouter } from '~pipra/server/routers/_app';
import {
  httpBatchLink,
  retryLink,
  splitLink,
  unstable_httpSubscriptionLink,
} from '@trpc/client';
import { createTRPCNext } from '@trpc/next';
import { EventSourcePolyfill } from 'event-source-polyfill';
import { isNil } from 'lodash-es';
import { CLIENT_ID_HEADER } from '~pipra/constants';
import { usePipraGlobalState } from '~pipra/lib/zustandStores/globalState';
import { usePipraSessionState } from '~pipra/lib/zustandStores/sessionState';

function getBaseUrl() {
  if (typeof window !== 'undefined')
    // browser should use relative path
    return '';
  // assume localhost
  return `http://localhost:${process.env.PORT ?? 3000}`;
}

interface PipraClientIdentity {
  accessToken: string
  clientId: string
}

function getHeaders(
  identity: PipraClientIdentity,
) {
  const { accessToken, clientId } = identity;
  return {
    Authorization: `Bearer ${accessToken}`,
    [CLIENT_ID_HEADER]: clientId,
  };
}

export const trpc = createTRPCNext<AppRouter>({
  config() {
    return {
      links: [
        // loggerLink({
        //   enabled: opts =>
        //     (process.env.NODE_ENV === 'development'
        //       && typeof window !== 'undefined')
        //     || (opts.direction === 'down' && opts.result instanceof Error),
        // }),
        splitLink({
          condition: op => op.type === 'subscription',
          true: [
            retryLink({
              retry: (opts) => {
                const code = opts.error.data?.code;
                if (!code) {
                  // This shouldn't happen as our httpSubscriptionLink will automatically retry within when there's a non-parsable response
                  console.error('No error code found, retrying', opts);
                  return true;
                }
                if (code === 'UNAUTHORIZED' || code === 'FORBIDDEN') {
                  return true;
                }
                return false;
              },
            }),
            unstable_httpSubscriptionLink({
              url: `${getBaseUrl()}/api/trpc`,
              EventSource: EventSourcePolyfill,
              /**
               * See https://trpc.io/docs/client/links/httpSubscriptionLink#updatingConfig
               *
               * After a 401/403 error we show user the login dialog
               * However we can't simply reset the subscription connection after logged in due to SSE limitations.
               *
               * Here we use retryLink to make trpc automatically fire up a retry on 401/403
               * and create a promise to block this retry until the user finished logging in.
               */
              eventSourceOptions: async () => {
                const accessToken = await new Promise<string>((resolve) => {
                  const isAuthenticated = (globalState: PipraGlobalState) =>
                    globalState.isAuthenticated === true && !isNil(globalState.accessToken);
                  const currentGlobalState = usePipraGlobalState.getState();
                  if (isAuthenticated(currentGlobalState)) {
                    resolve(currentGlobalState.accessToken!);
                  }
                  else {
                    const unsub = usePipraGlobalState.subscribe((state) => {
                      if (isAuthenticated(state)) {
                        resolve(state.accessToken!);
                        unsub();
                      }
                    });
                  }
                });
                const clientId = await new Promise<string>((resolve) => {
                  const hasClientId = (sessionState: PipraSessionState) =>
                    !isNil(sessionState.clientId);
                  const currentSessionState = usePipraSessionState.getState();
                  if (hasClientId(currentSessionState)) {
                    resolve(currentSessionState.clientId!);
                  }
                  else {
                    const unsub = usePipraSessionState.subscribe((state) => {
                      if (hasClientId(state)) {
                        resolve(state.clientId!);
                        unsub();
                      }
                    });
                  }
                });
                return {
                  headers: getHeaders({ accessToken, clientId }),
                  heartbeatTimeout: 3 * 60 * 1000,
                };
              },
            }),
          ],
          false: httpBatchLink({
            url: `${getBaseUrl()}/api/trpc`,
            headers: async () => {
              const accessToken = usePipraGlobalState.getState().accessToken;
              const clientId = usePipraSessionState.getState().clientId;
              const hasIdentity = !isNil(accessToken) && !isNil(clientId);
              return hasIdentity ? getHeaders({ accessToken, clientId }) : {};
            },
          }),
        }),
      ],
      queryClientConfig: {
        defaultOptions: {
          queries: {
            retry(failureCount, error) {
              if (error.message === 'UNAUTHORIZED') {
                usePipraGlobalState.getState().requestLogin();
                return false;
              }
              return failureCount < 3;
            },
          },
        },
      },
    };
  },
  /**
   * @see https://trpc.io/docs/v11/ssr
   */
  ssr: false,
});
