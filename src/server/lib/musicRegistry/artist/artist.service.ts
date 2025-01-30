import type { ArtistId, SongId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { artistInclude, type ArtistOutput, convertArtistForOutput } from '~pipra/server/lib/musicRegistry/artist/artist.schema';
import { convertSongForOutput, songInclude, type SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import prisma from '~pipra/server/lib/prisma';

export async function queryArtists(prismaPagniation: PrismaPagination<ArtistId>, queryString: string | undefined): Promise<ArtistOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const artists = await prisma.artist.findMany({
    take: limit + 1,
    where: queryString ? { name: { contains: queryString, mode: 'insensitive' } } : undefined,
    cursor: cursor ? { id: cursor } : undefined,
    include: artistInclude,
  });
  return artists.map(convertArtistForOutput);
};

export async function getArtist(id: ArtistId): Promise<ArtistOutput | null> {
  const artist = await prisma.artist.findUnique({ where: { id }, include: artistInclude });
  return artist ? convertArtistForOutput(artist) : null;
}

export async function getSongsByArtist(artistId: ArtistId, pagination: PrismaPagination<SongId>): Promise<SongOutput[]> {
  const { limit, cursor } = pagination;
  const songs = await prisma.song.findMany({
    where: { artists: { some: { id: artistId } } },
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: songInclude,
  });
  return songs.map(convertSongForOutput);
}
