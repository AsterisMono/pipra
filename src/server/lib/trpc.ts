import type { Prisma, Role } from '@prisma/client';
import type { CreateNextContextOptions, NextApiRequest } from '@trpc/server/adapters/next';
import type { PipraClient } from '~pipra/server/lib/pipraNetwork/clientManager';
import {
  type inferProcedureBuilderResolverOptions,
  initTRPC,
  TRPCError,
} from '@trpc/server';
import { isNil } from 'lodash-es';
import { z } from 'zod';
import { CLIENT_ID_HEADER } from '~pipra/constants';
import { getActiveClientById } from '~pipra/server/lib/pipraNetwork/clientManager';
import prisma from '~pipra/server/lib/prisma';
import { type ClientId, customNullable, isUuid, type UserId, type Uuid } from '~pipra/types/branded';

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

/**
 * This is super dangerous and ugly!
 */
export function infiniteQueryProcedure<
  IdBrandType extends Uuid,
  PrismaEntityName extends Prisma.TypeMap['meta']['modelProps'],
  OutputItemSchema extends z.ZodTypeAny,
>(
  prismaEntityName: PrismaEntityName,
  outputItemSchema: OutputItemSchema,
  extraFindManyArgs?: Prisma.Args<typeof prisma[typeof prismaEntityName], 'findMany'>,
) {
  const prismaEntity = prisma[prismaEntityName];
  type FindManyArgs = Prisma.Args<typeof prismaEntity, 'findMany'>;
  return protectedProcedure
    .input(z.object({
      query: z.custom<Pick<FindManyArgs, 'where' | 'orderBy' | 'select'>>().optional(),
      limit: z.number().min(1).max(1000).default(10),
      cursor: z.custom<IdBrandType>(isUuid).optional(),
    }))
    .output(z.object({
      items: z.array(outputItemSchema),
      totalCount: z.number(),
      totalLength: z.number(),
      nextCursor: z.custom<IdBrandType>(customNullable(isUuid)).nullable(),
    }))
    .query(async ({ input }) => {
      const { limit, cursor, query } = input as any;
      const findManyArgs = {
        take: limit as number + 1,
        cursor: cursor ? { id: cursor } : undefined,
        ...extraFindManyArgs,
        ...query,
      } satisfies FindManyArgs;
      const result: Prisma.Result<typeof prismaEntity, typeof findManyArgs, 'findMany'>
        = await (prismaEntity as any).findMany(findManyArgs);
      const items: z.infer<OutputItemSchema>[] = result.map(item => outputItemSchema.parse(item));
      const aggregateArgs = {
        _sum: {
          length: true,
        },
        _count: {
          id: true,
        },
        where: {
          ...query?.where,
        },
      };
      const total: Prisma.Result<typeof prismaEntity, typeof aggregateArgs, 'aggregate'> = await (prismaEntity as any).aggregate(aggregateArgs);

      let nextCursor: IdBrandType | null = null;
      if (items.length > limit) {
        const nextItem = items.pop();
        nextCursor = nextItem?.id ?? null;
      }
      return {
        items,
        nextCursor,
        totalCount: total._count.id,
        totalLength: total._sum.length ?? 0,
      } as any;
    });
}
