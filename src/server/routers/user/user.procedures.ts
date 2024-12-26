import { randomBytes } from 'node:crypto';
import { TRPCError } from '@trpc/server';
import z from 'zod';
import { getActiveClientsByUser } from '~pipra/server/lib/pipraNetwork/clientManager';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure, publicProcedure } from '~pipra/server/lib/trpc';
import { PipraClientSignatureSchema } from '~pipra/server/routers/eventChannel/eventChannel.procedures';
import { comparePassword } from '~pipra/server/utils/passwordHash';
import { UserSchema } from '~pipraPrisma/generated/zod';

export const loginProcedure = publicProcedure
  .input(
    z.object({
      userName: z.string(),
      password: z.string(),
    }),
  )
  .output(
    z.object({
      accessToken: z.string(),
    }),
  )
  .mutation(async ({ input }) => {
    const user = await prisma.user.findUnique({
      where: {
        userName: input.userName,
      },
    });
    if (!user || !(await comparePassword(user.passwordHash, input.password))) {
      throw new TRPCError({
        code: 'UNAUTHORIZED',
      });
    }
    const token = randomBytes(32).toString('hex');
    const result = await prisma.accessToken.create({
      data: {
        token,
        user: {
          connect: user,
        },
      },
    });
    return {
      accessToken: result.token,
    };
  });

export const userInfoProcedure = protectedProcedure
  .output(
    UserSchema.pick({
      userName: true,
      displayName: true,
      role: true,
    }),
  )
  .query(async ({ ctx }) => {
    return {
      userName: ctx.session.user.userName,
      displayName: ctx.session.user.displayName,
      role: ctx.session.user.role,
    };
  });

export const getActiveClientProcedure = protectedProcedure
  .output(z.array(PipraClientSignatureSchema))
  .query((opts) => {
    return getActiveClientsByUser(opts.ctx.session.user.id);
  });
