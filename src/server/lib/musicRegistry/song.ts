import type { SongId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import prisma from '~pipra/server/lib/prisma';
import { type SongOutput, SongOutputSchema } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';

export async function getAllSongs(prismaPagniation: PrismaPagination<SongId>): Promise<SongOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const songs = await prisma.song.findMany({
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: {
      artists: true,
      album: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
  return songs.map(it => SongOutputSchema.parse(it));
};
