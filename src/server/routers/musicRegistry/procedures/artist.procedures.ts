import type { ArtistId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { ArtistOutputSchema } from '~pipra/server/lib/musicRegistry/artist/artist.schema';
import { queryArtists } from '~pipra/server/lib/musicRegistry/artist/artist.service';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { getInfiniteQueryInputSchema, getInfiniteQueryOutputSchema } from '~pipra/server/utils/infiniteUtils';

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
