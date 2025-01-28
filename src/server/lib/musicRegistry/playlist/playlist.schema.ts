import type { Prisma } from '@prisma/client';
import type prisma from '~pipra/server/lib/prisma';
import { z } from 'zod';
import { isUuid, type PlaylistId, type SongId, type UserId } from '~pipra/types/branded';

export const PlaylistOutputSchema = z.object({
  id: z.custom<PlaylistId>(isUuid),
  name: z.string(),
  ownerId: z.custom<UserId>(isUuid),
  ownerName: z.string(),
  coverSongId: z.custom<SongId>(isUuid),
  songCount: z.number(),
});

export type PlaylistOutput = z.infer<typeof PlaylistOutputSchema>;

export function convertPlaylistForOutput(
  playlist: NonNullable<Prisma.Result<typeof prisma.playlist, {
    include: typeof playlistInclude
  }, 'findFirst'>>,
): PlaylistOutput {
  return {
    id: playlist.id as PlaylistId,
    name: playlist.name,
    ownerId: playlist.owner.id as UserId,
    ownerName: playlist.owner.displayName,
    coverSongId: playlist.songs[0].songId as SongId,
    songCount: playlist.songs.length,
  };
}

export const playlistInclude = {
  songs: true,
  owner: true,
} as const satisfies Prisma.Args<typeof prisma.playlist, 'findFirst'>['include'];
