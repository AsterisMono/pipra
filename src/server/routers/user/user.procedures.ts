import { randomBytes } from 'node:crypto';
import { TRPCError } from '@trpc/server';
import z from 'zod';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure, publicProcedure } from '~pipra/server/lib/trpc';
import { comparePassword } from '~pipra/server/utils/passwordHash';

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
    // TODO: Use UserSchema
    z.object({
      userName: z.string(),
      displayName: z.string(),
      role: z.union([
        z.literal('ADMIN'),
        z.literal('USER'),
      ]),
    }),
  )
  .query(async ({ ctx }) => {
    return {
      userName: ctx.session.user.userName,
      displayName: ctx.session.user.displayName,
      role: ctx.session.user.role,
    };
  });
