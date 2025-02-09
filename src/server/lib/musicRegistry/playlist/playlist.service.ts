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
    // ooo spooky!
    // Here cursor is of type SongId instead of PlaylistSongId
    cursor: cursor ? { playlist_song_unique: { playlistId, songId: cursor } } : undefined,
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
    orderBy: { createdAt: 'desc' },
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

export async function reorderPlaylistSongs(
  playlistId: PlaylistId,
  songIdsToMove: SongId[],
  newPosition: number,
): Promise<PlaylistOutput> {
  return await prisma.$transaction(async (tx) => {
    // 1. Get all existing songs
    const existingPlaylistSongs = await tx.playlistSong.findMany({
      where: { playlistId },
      orderBy: { positionInPlaylist: 'asc' },
    });

    // 2. Convert to ID array
    const currentSongIds = existingPlaylistSongs.map(ps => ps.songId) as SongId[];

    // 3. Validate that all songs to move exist
    if (!songIdsToMove.every(id => currentSongIds.includes(id))) {
      throw new Error('Some songs are not in the playlist');
    }

    // 4. Insert placeholders at specified position
    const withPlaceholders: (SongId | number)[] = currentSongIds;
    const placeholders: number[] = Array.from({ length: songIdsToMove.length }, (_, i) => i);
    withPlaceholders.splice(newPosition, 0, ...placeholders);

    // 5. Remove songs to be reordered
    const withoutMovedSongs = withPlaceholders.filter(
      id => typeof id === 'number' || !songIdsToMove.includes(id as SongId),
    );

    // 6. Replace placeholders
    const finalSongIds = withoutMovedSongs.map(id =>
      typeof id === 'number' ? songIdsToMove[id] : id,
    ) as SongId[];

    // 7. Rebuild playlist-song associations
    await tx.playlistSong.deleteMany({
      where: { playlistId },
    });

    await tx.playlistSong.createMany({
      data: finalSongIds.map((songId, index) => ({
        songId,
        playlistId,
        positionInPlaylist: index,
      })),
    });

    const updatedPlaylist = await tx.playlist.findUnique({
      where: { id: playlistId },
      include: playlistInclude,
    });

    return convertPlaylistForOutput(updatedPlaylist!);
  });
}

export async function insertSongsToPlaylist(playlistId: PlaylistId, songIds: SongId[], position: number): Promise<PlaylistOutput> {
  return await prisma.$transaction(async (tx) => {
    // 1. Get all existing songs
    const existingPlaylistSongs = await tx.playlistSong.findMany({
      where: { playlistId },
      orderBy: { positionInPlaylist: 'asc' },
    });

    // 2. Convert to ID array
    const currentSongIds = existingPlaylistSongs.map(ps => ps.songId) as SongId[];

    // 3. Insert placeholders at specified position
    const withPlaceholders: (SongId | number)[] = currentSongIds;
    const placeholders: number[] = Array.from({ length: songIds.length }, (_, i) => i);
    withPlaceholders.splice(position, 0, ...placeholders);

    // 4. Remove existing songs that will be inserted
    const withoutDuplicates = withPlaceholders.filter(
      id => typeof id === 'number' || !songIds.includes(id as SongId),
    );

    // 5. Replace placeholders
    const finalSongIds = withoutDuplicates.map(id =>
      typeof id === 'number' ? songIds[id] : id,
    );

    // 6. Rebuild playlist-song associations
    await tx.playlistSong.deleteMany({
      where: { playlistId },
    });

    await tx.playlistSong.createMany({
      data: finalSongIds.map((songId, index) => ({
        songId,
        playlistId,
        positionInPlaylist: index,
      })),
    });

    const updatedPlaylist = await tx.playlist.findUnique({
      where: { id: playlistId },
      include: playlistInclude,
    });

    return convertPlaylistForOutput(updatedPlaylist!);
  });
}
