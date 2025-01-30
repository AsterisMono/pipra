import type { Prisma } from '@prisma/client';
import type prisma from '~pipra/server/lib/prisma';
import { z } from 'zod';
import { apiSongCoverImage } from '~pipra/constants';
import { type AlbumId, isUuid, type SongId } from '~pipra/types/branded';

export const AlbumOutputSchema = z.object({
  id: z.custom<AlbumId>(isUuid),
  title: z.string(),
  coverImageSrc: z.string().optional(),
  albumArtists: z.string(),
});

export type AlbumOutput = z.infer<typeof AlbumOutputSchema>;

export const albumInclude: Prisma.AlbumInclude = {
  songs: true,
};

export function convertAlbumForOutput(
  album: NonNullable<Prisma.Result<typeof prisma.album, {
    include: typeof albumInclude
  }, 'findFirst'>>,
): AlbumOutput {
  return {
    id: album.id as AlbumId,
    title: album.title,
    coverImageSrc: album.songs.length > 0
      ? apiSongCoverImage(album.songs[0].id as SongId)
      : undefined,
    albumArtists: album.albumArtists,
  };
}
