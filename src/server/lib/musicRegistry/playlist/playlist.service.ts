import type { AddSongsToPlaylistOutput, PlaylistOutput } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import type { PlaylistId, SongId, UserId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { convertPlaylistForOutput, playlistInclude } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import { convertSongForOutput, songInclude, type SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import prisma from '~pipra/server/lib/prisma';

export async function getSongsByPlaylist(playlistId: PlaylistId, prismaPagniation: PrismaPagination<SongId>): Promise<SongOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const playlistSongs = await prisma.playlistSong.findMany({
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: {
      song: {
        include: songInclude,
      },
    },
    where: { playlistId },
    orderBy: { positionInPlaylist: 'asc' },
  });
  return playlistSongs.map(it => convertSongForOutput(it.song));
}

// TODO: Extract
export async function queryPlaylists(prismaPagniation: PrismaPagination<PlaylistId>, queryString: string | undefined): Promise<PlaylistOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const playlists = await prisma.playlist.findMany({
    take: limit + 1,
    where: queryString ? { name: { contains: queryString, mode: 'insensitive' } } : undefined,
    cursor: cursor ? { id: cursor } : undefined,
    include: playlistInclude,
  });
  return playlists.map(convertPlaylistForOutput);
}

export async function getPlaylist(id: PlaylistId): Promise<PlaylistOutput | null> {
  const playlist = await prisma.playlist.findUnique({
    where: { id },
    include: playlistInclude,
  });
  return playlist ? convertPlaylistForOutput(playlist) : null;
}

export async function createPlaylist(name: string, description: string, ownerId: UserId): Promise<PlaylistOutput> {
  const newPlaylist = await prisma.playlist.create({
    data: {
      name,
      description,
      owner: {
        connect: { id: ownerId },
      },
    },
    include: playlistInclude,
  });
  return convertPlaylistForOutput(newPlaylist);
}

export async function deletePlaylist(id: PlaylistId): Promise<PlaylistOutput> {
  const deleted = await prisma.playlist.delete({
    where: { id },
    include: playlistInclude,
  });
  return convertPlaylistForOutput(deleted);
}

export async function addSongsToPlaylist(playlistId: PlaylistId, songs: SongId[]): Promise<AddSongsToPlaylistOutput> {
  // Find songs that are already in the playlist
  const existingSongs = await prisma.playlistSong.findMany({
    where: {
      playlistId,
      songId: {
        in: songs,
      },
    },
    select: {
      songId: true,
    },
  });

  const existingSongIds = existingSongs.map(song => song.songId);
  const songsToAdd = songs.filter(songId => !existingSongIds.includes(songId));

  if (songsToAdd.length > 0) {
    const currentMaxPosition = (await prisma.playlistSong.aggregate({
      _max: {
        positionInPlaylist: true,
      },
      where: {
        playlistId,
      },
    }))._max.positionInPlaylist ?? 0;

    await prisma.playlistSong.createMany({
      data: songsToAdd.map((songId, index) => ({
        songId,
        playlistId,
        positionInPlaylist: currentMaxPosition + 1 + index,
      })),
    });
  }

  return {
    added: songsToAdd,
    alreadyInPlaylist: existingSongIds as SongId[],
  };
}

export async function removeSongsFromPlaylist(playlistId: PlaylistId, songs: SongId[]): Promise<PlaylistOutput> {
  await prisma.playlistSong.deleteMany({
    where: { playlistId, songId: { in: songs } },
  });
  return (await getPlaylist(playlistId))!;
}

export async function isSongInPlaylist(playlistId: PlaylistId, songId: SongId): Promise<boolean> {
  const playlistSong = await prisma.playlistSong.findUnique({
    where: {
      playlist_song_unique: { playlistId, songId },
    },
  });
  return !!playlistSong;
}
