import type { AlbumId, SongId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { convertSongForOutput, songInclude, type SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import prisma from '~pipra/server/lib/prisma';
import { albumInclude, type AlbumOutput, convertAlbumForOutput } from './album.schema';

export async function queryAlbums(
  prismaPagination: PrismaPagination<AlbumId>,
  queryString?: string,
): Promise<AlbumOutput[]> {
  const { limit, cursor } = prismaPagination;
  const albums = await prisma.album.findMany({
    take: limit + 1,
    where: queryString
      ? { title: { contains: queryString, mode: 'insensitive' } }
      : undefined,
    cursor: cursor ? { id: cursor } : undefined,
    include: albumInclude,
  });
  return albums.map(convertAlbumForOutput);
}

export async function getAlbum(id: AlbumId): Promise<AlbumOutput | null> {
  const album = await prisma.album.findUnique({
    where: { id },
    include: albumInclude,
  });
  return album ? convertAlbumForOutput(album) : null;
}

export async function getSongsByAlbum(
  albumId: AlbumId,
  pagination: PrismaPagination<SongId>,
): Promise<SongOutput[]> {
  const { limit, cursor } = pagination;
  const songs = await prisma.song.findMany({
    take: limit + 1,
    where: { albumId },
    cursor: cursor ? { id: cursor } : undefined,
    include: songInclude,
  });
  return songs.map(convertSongForOutput);
}
