import type { Role } from '@prisma/client';
import type { CreateNextContextOptions, NextApiRequest } from '@trpc/server/adapters/next';
import type { PipraClient } from '~pipra/server/lib/pipraNetwork/clientManager';
import type { ClientId, UserId } from '~pipra/types/branded';
import {
  type inferProcedureBuilderResolverOptions,
  initTRPC,
  TRPCError,
} from '@trpc/server';
import { isNil } from 'lodash-es';
import { CLIENT_ID_HEADER } from '~pipra/constants';
import { getActiveClientById } from '~pipra/server/lib/pipraNetwork/clientManager';
import prisma from '~pipra/server/lib/prisma';

interface Context {
  session: {
    user: {
      id: UserId
      role: Role
      userName: string
      displayName: string
    }
  } | undefined
  clientId: ClientId
  activeClientInstance: PipraClient | undefined
}

async function getAuthSession(req: NextApiRequest) {
  if (req.headers.authorization) {
    const [, token] = req.headers.authorization.split(' ');
    const result = await prisma.accessToken.findUnique({
      where: {
        token,
      },
      select: {
        user: true,
      },
    });
    if (isNil(result))
      return undefined;
    return {
      user: {
        ...result.user,
        id: result.user.id as UserId,
      },
    };
  }
  else {
    return undefined;
  }
}

function getClientId(req: NextApiRequest) {
  // TODO: dont assume that clientId is always present
  return req.headers[CLIENT_ID_HEADER] as ClientId;
}

export async function createContext({
  req,
}: CreateNextContextOptions): Promise<Context> {
  return {
    session: await getAuthSession(req),
    clientId: getClientId(req),
    activeClientInstance: getActiveClientById(getClientId(req)),
  };
}

/**
 * Initialization of tRPC backend
 * Should be done only once per backend!
 */
const t = initTRPC.context<Context>().create({
  sse: {
    /**
     * Looking for a reconnect timer? (spoiler: it's configured to 180s)
     * See client-side implementations - we used a polyfill, and it's configured there
     */
    ping: {
      enabled: true,
      intervalMs: 60 * 1000,
    },
  },
});

/**
 * Export reusable router and procedure helpers
 * that can be used throughout the router
 */
export const router = t.router;
export const publicProcedure = t.procedure;
export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
  if (isNil(ctx.session?.user)) {
    throw new TRPCError({ code: 'UNAUTHORIZED' });
  }
  return next({
    ctx: {
      session: ctx.session,
    },
  });
});
export type ProtectedProcedureCtx = inferProcedureBuilderResolverOptions<
  typeof protectedProcedure
>['ctx'];
