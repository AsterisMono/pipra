import type { Role } from '@prisma/client';
import type { CreateFastifyContextOptions } from '@trpc/server/adapters/fastify';
import type { UserId } from '~pipra/types/branded';
import {
  type inferProcedureBuilderResolverOptions,
  initTRPC,
  TRPCError,
} from '@trpc/server';
import { isNil } from 'lodash-es';
import prisma from '~pipra/server/lib/prisma';

export interface Context {
  session: {
    user: {
      id: UserId
      role: Role
      userName: string
      displayName: string
    }
  } | null
}

export async function getSession(req: { headers: { authorization?: string } }) {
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
      return { session: null };
    return {
      session: {
        user: {
          ...result.user,
          id: result.user.id as UserId,
        },
      },
    };
  }
  else {
    return { session: null };
  }
}

export async function createContext({
  req,
}: CreateFastifyContextOptions): Promise<Context> {
  return {
    ...(await getSession(req)),
  };
}

/**
 * Initialization of tRPC backend
 * Should be done only once per backend!
 */
const t = initTRPC.context<Context>().create();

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
