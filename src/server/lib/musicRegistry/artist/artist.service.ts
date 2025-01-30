import type { ArtistId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { artistInclude, type ArtistOutput, convertArtistForOutput } from '~pipra/server/lib/musicRegistry/artist/artist.schema';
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
