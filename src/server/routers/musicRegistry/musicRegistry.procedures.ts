import type { Prisma } from '@prisma/client';
import type { AlbumId, ArtistId, ProviderId, ProviderToken, SongId } from '~pipra/types/branded';
import { TRPCError } from '@trpc/server';
import { isNil, isString } from 'lodash-es';
import { z } from 'zod';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { isUuid } from '~pipra/types/branded';

const SongOutputSchema = z.object({
  id: z.custom<SongId>(isUuid),
  title: z.string(),
  length: z.number(),
  coverImagePath: z.string().nullish(),
  providerId: z.custom<ProviderId>(isUuid),
  providerToken: z.custom<ProviderToken>(isString),
  artists: z.array(z.object({
    id: z.custom<ArtistId>(isUuid),
    name: z.string(),
    avatarPath: z.string().nullish(),
  })),
  album: z.object({
    id: z.custom<AlbumId>(isUuid),
    title: z.string(),
    coverImagePath: z.string().nullish(),
  }).nullish(),
});

export type SongOutput = z.infer<typeof SongOutputSchema>;

export const getSong = protectedProcedure
  .input(z.object({
    id: z.custom<SongId>(isUuid),
  }))
  .output(SongOutputSchema)
  .query(async ({ input }) => {
    const { id } = input;
    const result = await prisma.song.findUnique({ where: { id }, include: { artists: true, album: true } }).then(song => SongOutputSchema.parse(song));
    if (isNil(result)) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Song not found' });
    }
    return result;
  });

export const querySongs = protectedProcedure
  .input(z.object({
    query: z.custom<
      Pick<Prisma.SongFindManyArgs, 'where' | 'orderBy' | 'select'>
    >().nullish(),
    limit: z.number().min(1).max(100).default(10),
    cursor: z.custom<SongId>(isUuid).nullish(),
  }))
  .output(z.object({
    items: z.array(SongOutputSchema),
    nextCursor: z.custom<SongId>(isUuid).nullish(),
  }))
  .query(async ({ input }) => {
    const { limit, cursor } = input;
    const songs = await prisma.song.findMany({
      take: limit + 1,
      cursor: cursor ? { id: cursor } : undefined,
      include: {
        artists: true,
        album: true,
      },
      ...input.query,
    }).then(songs => songs.map(song => SongOutputSchema.parse(song)));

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
