import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { convertSongForOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import prisma from '~pipra/server/lib/prisma';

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
  return songs.map(convertSongForOutput);
};

export async function getSong(id: SongId): Promise<SongOutput | null> {
  const song = await prisma.song.findUnique({
    where: { id },
    include: {
      artists: true,
      album: true,
    },
  });
  return song ? convertSongForOutput(song) : null;
}
