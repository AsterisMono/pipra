import type { Prisma } from '@prisma/client';
import type prisma from '~pipra/server/lib/prisma';
import { z } from 'zod';
import { apiArtistAvatarImage, apiSongCoverImage } from '~pipra/constants';
import { type ArtistId, isUuid, type SongId } from '~pipra/types/branded';

export const ArtistOutputSchema = z.object({
  id: z.custom<ArtistId>(isUuid),
  name: z.string(),
  avatarSrc: z.string().optional(),
});

export type ArtistOutput = z.infer<typeof ArtistOutputSchema>;

export const artistInclude: Prisma.ArtistInclude = {
  songs: true,
};

export function convertArtistForOutput(
  artist: NonNullable<Prisma.Result<typeof prisma.artist, {
    include: typeof artistInclude
  }, 'findFirst'>>,
): ArtistOutput {
  return {
    id: artist.id as ArtistId,
    name: artist.name,
    avatarSrc: artist.avatarPath
      ? apiArtistAvatarImage(artist.id as ArtistId)
      : artist.songs.length > 0
        ? apiSongCoverImage(artist.songs[0].id as SongId)
        : undefined,
  };
};
