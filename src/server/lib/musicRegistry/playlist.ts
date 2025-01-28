import type { Prisma } from '@prisma/client';
import type { PrismaPagination } from '~pipra/server/lib/musicRegistry';
import type { PlaylistOutput } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import type { PlaylistId, SongId, UserId } from '~pipra/types/branded';
import prisma from '~pipra/server/lib/prisma';
import { type SongOutput, SongOutputSchema } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';

export async function getSongsByPlaylist(playlistId: PlaylistId, prismaPagniation: PrismaPagination<SongId>): Promise<SongOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const playlistSongs = await prisma.playlistSong.findMany({
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: {
      song: {
        include: { artists: true, album: true },
      },
    },
    where: { playlistId },
    orderBy: { positionInPlaylist: 'asc' },
  });
  return playlistSongs.map(it => SongOutputSchema.parse(it.song));
}

export function convertPlaylistForOutput(
  playlist: NonNullable<Prisma.Result<typeof prisma.playlist, { include: { owner: true, songs: true } }, 'findFirst'>>,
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

// TODO: Extract
export async function getAllPlaylists(prismaPagniation: PrismaPagination<PlaylistId>): Promise<PlaylistOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const playlists = await prisma.playlist.findMany({
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: {
      owner: true,
      songs: true,
    },
  });
  return playlists.map(convertPlaylistForOutput);
}

export async function getPlaylist(id: PlaylistId): Promise<PlaylistOutput | null> {
  const playlist = await prisma.playlist.findUnique({
    where: { id },
    include: {
      owner: true,
      songs: true,
    },
  });
  return playlist ? convertPlaylistForOutput(playlist) : null;
}
