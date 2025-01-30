import type { PrismaPagination } from '~pipra/types/utilTypes';
import { z } from 'zod';
import { AlbumOutputSchema } from '~pipra/server/lib/musicRegistry/album/album.schema';
import { getAlbum, queryAlbums } from '~pipra/server/lib/musicRegistry/album/album.service';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { getInfiniteQueryInputSchema, getInfiniteQueryOutputSchema } from '~pipra/server/utils/infiniteUtils';
import { type AlbumId, isUuid } from '~pipra/types/branded';

export const getInfiniteAlbumsProcedure = protectedProcedure.input(
  getInfiniteQueryInputSchema<AlbumId>(),
).output(
  getInfiniteQueryOutputSchema<typeof AlbumOutputSchema, AlbumId>(AlbumOutputSchema),
).query(async ({ input }) => {
  const pagination: PrismaPagination<AlbumId> = input;
  const items = await queryAlbums(pagination, input.queryString);
  const totalCount = await prisma.album.count();

  let nextCursor: AlbumId | undefined;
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

export const getAlbumProcedure = protectedProcedure
  .input(z.object({ id: z.custom<AlbumId>(isUuid) }))
  .output(AlbumOutputSchema.nullable())
  .query(async ({ input }) => {
    return getAlbum(input.id);
  });
