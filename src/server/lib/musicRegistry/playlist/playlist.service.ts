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

async function normalizePositionInPlaylist(playlistId: PlaylistId) {
  return await prisma.$transaction(async (tx) => {
    const allPlaylistSongs = await tx.playlistSong.findMany({
      where: { playlistId },
      orderBy: { positionInPlaylist: 'asc' },
    });

    await tx.playlistSong.updateMany({
      where: { playlistId },
      data: { positionInPlaylist: { increment: 10000 } },
    });

    await Promise.all(
      allPlaylistSongs.map((ps, index) =>
        tx.playlistSong.update({
          where: { id: ps.id },
          data: { positionInPlaylist: index },
        }),
      ),
    );
  });
}

export async function reorderPlaylistSongs(
  playlistId: PlaylistId,
  songIdsToMove: SongId[],
  newPosition: number,
): Promise<PlaylistOutput> {
  await prisma.$transaction(async (tx) => {
    // 获取播放列表中所有歌曲的当前顺序
    const allPlaylistSongs = await tx.playlistSong.findMany({
      where: { playlistId },
      orderBy: { positionInPlaylist: 'asc' },
    });

    // 验证所有要移动的歌曲都在播放列表中
    const songsToMove = allPlaylistSongs.filter(ps => songIdsToMove.includes(ps.songId as SongId));
    if (songsToMove.length !== songIdsToMove.length) {
      throw new Error('Some songs are not in the playlist');
    }

    // 找到当前最大位置值
    const maxPosition = Math.max(...allPlaylistSongs.map(ps => ps.positionInPlaylist));
    const basePosition = maxPosition + 1; // 使用比当前最大值更大的基准值

    // 计算所有歌曲的新位置
    const updates = allPlaylistSongs.map((ps) => {
      const currentPos = ps.positionInPlaylist;
      let newPos: number;

      if (songIdsToMove.includes(ps.songId as SongId)) {
        // 要移动的歌曲
        const indexInMoveList = songIdsToMove.indexOf(ps.songId as SongId);
        newPos = basePosition + newPosition + indexInMoveList;
      }
      else if (currentPos < newPosition) {
        // 在目标位置之前的歌曲
        newPos = basePosition + currentPos;
      }
      else {
        // 在目标位置之后的歌曲
        newPos = basePosition + currentPos + songIdsToMove.length;
      }

      return {
        songId: ps.songId,
        newPosition: newPos,
      };
    });

    await Promise.all(
      updates.map(update =>
        tx.playlistSong.update({
          where: {
            playlist_song_unique: { playlistId, songId: update.songId },
          },
          data: { positionInPlaylist: update.newPosition },
        }),
      ),
    );
  });

  await normalizePositionInPlaylist(playlistId);
  const updatedPlaylist = await prisma.playlist.findUnique({
    where: { id: playlistId },
    include: playlistInclude,
  });

  return convertPlaylistForOutput(updatedPlaylist!);
}
