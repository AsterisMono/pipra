import { TRPCError } from '@trpc/server';
import { isNil } from 'lodash-es';
import { z } from 'zod';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { AlbumSchema, ArtistSchema, SongSchema } from '~pipraPrisma/generated/zod';

const SongOutputSchema = SongSchema.pick({
  id: true,
  title: true,
  length: true,
  coverImagePath: true,
  providerId: true,
  providerToken: true,
}).extend({
  artists: z.array(ArtistSchema.pick({
    id: true,
    name: true,
    avatarPath: true,
  })),
  album: AlbumSchema.pick({
    id: true,
    title: true,
    coverImagePath: true,
  }).nullish(),
});

export type SongOutput = z.infer<typeof SongOutputSchema>;

export const getSong = protectedProcedure
  .input(z.object({
    id: z.string(),
  }))
  .output(SongOutputSchema)
  .query(async ({ input }) => {
    const { id } = input;
    const result = await prisma.song.findUnique({ where: { id }, include: { artists: true, album: true } });
    if (isNil(result)) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Song not found' });
    }
    return result;
  });

export const querySongs = protectedProcedure
  .input(z.object({
    limit: z.number().min(1).max(100).default(10),
    cursor: z.string().nullish(),
  }))
  .output(z.object({
    items: z.array(SongOutputSchema),
    nextCursor: z.string().nullish(),
  }))
  .query(async ({ input }) => {
    const { limit, cursor } = input;
    const songs = await prisma.song.findMany({
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        artists: true,
        album: true,
      },
    });

    let nextCursor: typeof cursor;
    if (songs.length > limit) {
      const nextItem = songs.pop();
      nextCursor = nextItem!.id;
    }

    return {
      items: songs,
      nextCursor,
    };
  });

export const purgeCache = protectedProcedure.mutation(async () => {
  await prisma.musicCache.deleteMany();
});
