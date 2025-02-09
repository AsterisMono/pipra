import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { convertSongForOutput, songInclude } from '~pipra/server/lib/musicRegistry/song/song.schema';
import prisma from '~pipra/server/lib/prisma';

export async function getAllSongs(prismaPagniation: PrismaPagination<SongId>): Promise<SongOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const songs = await prisma.song.findMany({
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: songInclude,
    orderBy: {
      createdAt: 'desc',
    },
  });
  return songs.map(convertSongForOutput);
};

export async function getSong(id: SongId): Promise<SongOutput | null> {
  const song = await prisma.song.findUnique({
    where: { id },
    include: songInclude,
  });
  return song ? convertSongForOutput(song) : null;
}

export async function getManySongs(ids: SongId[]): Promise<SongOutput[]> {
  const songs = await prisma.song.findMany({
    where: {
      id: {
        in: ids,
      },
    },
    include: songInclude,
  });
  if (songs.length !== ids.length)
    throw new Error('Some songs were not found');
  return songs.map(convertSongForOutput);
}
