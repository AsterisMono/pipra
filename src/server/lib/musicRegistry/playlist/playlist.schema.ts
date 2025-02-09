import type { Prisma } from '@prisma/client';
import type prisma from '~pipra/server/lib/prisma';
import { z } from 'zod';
import { apiSongCoverImage } from '~pipra/constants';
import { isUuid, type PlaylistId, type SongId, type UserId } from '~pipra/types/branded';

export const PlaylistOutputSchema = z.object({
  id: z.custom<PlaylistId>(isUuid),
  name: z.string(),
  ownerId: z.custom<UserId>(isUuid),
  ownerName: z.string(),
  coverImageSrc: z.string().optional(),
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
    coverImageSrc: playlist.songs.length > 0 ? apiSongCoverImage(playlist.songs[0].songId as SongId) : undefined,
    songCount: playlist.songs.length,
  };
}

export const playlistInclude = {
  songs: true,
  owner: true,
} as const satisfies Prisma.Args<typeof prisma.playlist, 'findFirst'>['include'];

export const AddSongsToPlaylistOutputSchema = z.object({
  added: z.array(z.custom<SongId>(isUuid)),
  alreadyInPlaylist: z.array(z.custom<SongId>(isUuid)),
});

export type AddSongsToPlaylistOutput = z.infer<typeof AddSongsToPlaylistOutputSchema>;
