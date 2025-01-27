import type { AlbumId, ArtistId, ProviderId, ProviderToken, SongId } from '~pipra/types/branded';
import { TRPCError } from '@trpc/server';
import { isNil, isString } from 'lodash-es';
import { z } from 'zod';
import prisma from '~pipra/server/lib/prisma';
import { infiniteQueryProcedure, protectedProcedure } from '~pipra/server/lib/trpc';
import { isUuid } from '~pipra/types/branded';

const SongOutputSchema = z.object({
  id: z.custom<SongId>(isUuid),
  title: z.string(),
  length: z.number(),
  coverImagePath: z.string().nullable(),
  sourceUrl: z.string().nullable(),
  providerId: z.custom<ProviderId>(isUuid),
  providerToken: z.custom<ProviderToken>(isString),
  artists: z.array(z.object({
    id: z.custom<ArtistId>(isUuid),
    name: z.string(),
    avatarPath: z.string().nullable(),
  })),
  album: z.object({
    id: z.custom<AlbumId>(isUuid),
    title: z.string(),
    coverImagePath: z.string().nullable(),
  }).nullable(),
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

export const querySongs = infiniteQueryProcedure(
  'song',
  SongOutputSchema,
  {
    include: {
      artists: true,
      album: true,
    },
  },
);

export const purgeCache = protectedProcedure.mutation(async () => {
  await prisma.musicCache.deleteMany();
});
