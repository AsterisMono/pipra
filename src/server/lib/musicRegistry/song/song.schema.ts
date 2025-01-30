import type { Prisma } from '@prisma/client';
import type prisma from '~pipra/server/lib/prisma';
import { z } from 'zod';
import { apiAlbumCoverImage, apiArtistAvatarImage, apiSongCoverImage } from '~pipra/constants';
import { type AlbumId, type ArtistId, isString, isUuid, type ProviderId, type ProviderToken, type SongId } from '~pipra/types/branded';

export const SongOutputSchema = z.object({
  id: z.custom<SongId>(isUuid),
  title: z.string(),
  length: z.number(),
  coverImageSrc: z.string().optional(),
  sourceUrl: z.string().nullable(),
  providerId: z.custom<ProviderId>(isUuid),
  providerToken: z.custom<ProviderToken>(isString),
  artists: z.array(z.object({
    id: z.custom<ArtistId>(isUuid),
    name: z.string(),
    avatarSrc: z.string().optional(),
  })),
  album: z.object({
    id: z.custom<AlbumId>(isUuid),
    title: z.string(),
    coverImageSrc: z.string().optional(),
  }).nullable(),
  position: z.number().optional(),
});

export type SongOutput = z.infer<typeof SongOutputSchema>;

export function convertSongForOutput(
  song: NonNullable<Prisma.Result<typeof prisma.song, {
    include: typeof songInclude
  }, 'findFirst'>>,
): SongOutput {
  return {
    id: song.id as SongId,
    providerId: song.providerId as ProviderId,
    providerToken: song.providerToken as ProviderToken,
    title: song.title,
    length: song.length,
    coverImageSrc: apiSongCoverImage(song.id as SongId),
    sourceUrl: song.sourceUrl,
    artists: song.artists.map(it => ({
      id: it.id as ArtistId,
      name: it.name,
      avatarSrc: it.avatarPath ? apiArtistAvatarImage(it.id as ArtistId) : undefined,
    })),
    album: song.album
      ? {
          id: song.album.id as AlbumId,
          title: song.album.title,
          coverImageSrc: apiAlbumCoverImage(song.album.id as AlbumId),
        }
      : null,
  };
}

export const songInclude = {
  artists: true,
  album: true,
} as const satisfies Prisma.Args<typeof prisma.song, 'findFirst'>['include'];
