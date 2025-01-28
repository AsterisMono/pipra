import type { Prisma } from '@prisma/client';
import type prisma from '~pipra/server/lib/prisma';
import { z } from 'zod';
import { type AlbumId, type ArtistId, isString, isUuid, type ProviderId, type ProviderToken, type SongId } from '~pipra/types/branded';

export const SongOutputSchema = z.object({
  id: z.custom<SongId>(isUuid),
  title: z.string(),
  length: z.number(),
  coverImagePath: z.string().nullable(),
  sourceUrl: z.string().nullable(),
  providerId: z.custom<ProviderId>(isUuid),
  providerToken: z.custom<ProviderToken>(isString),
  artists: z.array(z.object({
    id: z.custom<ArtistId>(isUuid),
    name: z.string(),
    avatarPath: z.string().nullable(),
  })),
  album: z.object({
    id: z.custom<AlbumId>(isUuid),
    title: z.string(),
    coverImagePath: z.string().nullable(),
  }).nullable(),
  position: z.number().optional(),
});

export type SongOutput = z.infer<typeof SongOutputSchema>;

export function convertSongForOutput(
  song: NonNullable<Prisma.Result<typeof prisma.song, {
    include: { artists: true, album: true }
  }, 'findFirst'>>,
): SongOutput {
  return {
    id: song.id as SongId,
    providerId: song.providerId as ProviderId,
    providerToken: song.providerToken as ProviderToken,
    title: song.title,
    length: song.length,
    coverImagePath: song.coverImagePath,
    sourceUrl: song.sourceUrl,
    artists: song.artists.map(it => ({
      id: it.id as ArtistId,
      name: it.name,
      avatarPath: it.avatarPath,
    })),
    album: song.album
      ? {
          id: song.album.id as AlbumId,
          title: song.album.title,
          coverImagePath: song.album.title,
        }
      : null,
  };
}

export const songInclude = {
  artists: true,
  album: true,
} as const satisfies Prisma.Args<typeof prisma.song, 'findFirst'>['include'];
