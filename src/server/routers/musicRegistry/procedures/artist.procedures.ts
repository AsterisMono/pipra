import type { PrismaPagination } from '~pipra/types/utilTypes';
import { z } from 'zod';
import { ArtistOutputSchema } from '~pipra/server/lib/musicRegistry/artist/artist.schema';
import { getArtist, queryArtists } from '~pipra/server/lib/musicRegistry/artist/artist.service';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { getInfiniteQueryInputSchema, getInfiniteQueryOutputSchema } from '~pipra/server/utils/infiniteUtils';
import { type ArtistId, isUuid } from '~pipra/types/branded';

export const getInfiniteArtistsProcedure = protectedProcedure.input(
  getInfiniteQueryInputSchema<ArtistId>(),
).output(
  getInfiniteQueryOutputSchema<typeof ArtistOutputSchema, ArtistId>(ArtistOutputSchema),
).query(async ({ input }) => {
  const pagination: PrismaPagination<ArtistId> = input;
  const items = await queryArtists(pagination, input.queryString);
  const totalCount = await prisma.artist.count();

  let nextCursor: ArtistId | undefined;
  if (items.length > pagination.limit) {
    const nextItem = items.pop();
    nextCursor = nextItem!.id;
  }
  return {
    items,
    nextCursor,
    totalCount,
  };
});

export const getArtistProcedure = protectedProcedure
  .input(z.object({ id: z.custom<ArtistId>(isUuid) }))
  .output(ArtistOutputSchema.nullable())
  .query(async ({ input }) => {
    return getArtist(input.id);
  });
