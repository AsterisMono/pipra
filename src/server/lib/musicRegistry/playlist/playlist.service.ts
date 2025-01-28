import type { PlaylistId, SongId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import prisma from '~pipra/server/lib/prisma';
import { convertSongForOutput, type SongOutput } from '../song/song.schema';
import { convertPlaylistForOutput, type PlaylistOutput } from './playlist.schema';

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
  return playlistSongs.map(it => convertSongForOutput(it.song));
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
