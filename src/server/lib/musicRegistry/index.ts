import type { Album, Artist, MusicProvider, Prisma, Song } from '@prisma/client';
import type { AlbumMetadata, ArtistMetadata, GenericMusicProviderOption, MusicMetadata, PipraMusicProvider } from '~pipra/server/lib/musicProvider';
import type { PlaylistOutput } from '~pipra/server/routers/musicRegistry/procedures/playlist.procedures';
import type { ClientId, PlaylistId, ProviderClassId, ProviderId, ProviderToken, SongId, UserId, Uuid } from '~pipra/types/branded';
import { groupBy, isNil, max } from 'lodash-es';
import { BILIBILI_PROVIDER_CLASS, LOCAL_PROVIDER_CLASS, UNKNOWN_ARTIST_NAME, YOUTUBE_PROVIDER_CLASS } from '~pipra/constants';
import { LocalMusicProvider } from '~pipra/server/lib/musicProvider/localMusicProvider';
import { createYtdlpMusicProvider } from '~pipra/server/lib/musicProvider/ytdlpMusicProvider';
import { writeGenericCache, writeMusicCache } from '~pipra/server/lib/musicRegistry/cacheManager';
import { sendEvent } from '~pipra/server/lib/pipraNetwork/eventChannel';
import prisma from '~pipra/server/lib/prisma';
import { type SongOutput, SongOutputSchema } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { generateUUIDFromString } from '~pipra/server/utils/uuidHash';

type MusicProviderConstructor = new (id: ProviderId, options: GenericMusicProviderOption) => PipraMusicProvider;

const allProviders = new Map<ProviderClassId, MusicProviderConstructor>([
  [LOCAL_PROVIDER_CLASS, LocalMusicProvider],
  [YOUTUBE_PROVIDER_CLASS, createYtdlpMusicProvider(videoId => `https://www.youtube.com/watch?v=${videoId}`, YOUTUBE_PROVIDER_CLASS)],
  [BILIBILI_PROVIDER_CLASS, createYtdlpMusicProvider(videoId => `https://www.bilibili.com/video/${videoId}`, BILIBILI_PROVIDER_CLASS)],
]);

export async function writeArtist(tx: Prisma.TransactionClient, metadata: ArtistMetadata<'withStandardizedId'>): Promise<Artist> {
  const cachedAvatar
    = !isNil(metadata.avatar)
      ? await writeGenericCache(metadata.avatar.data, metadata.avatar.mimeType)
      : undefined;
  return await tx.artist.upsert({
    where: {
      id: metadata.id,
    },
    create: {
      id: metadata.id,
      name: metadata.name,
      avatarPath: cachedAvatar,
    },
    update: {
      name: metadata.name,
      avatarPath: cachedAvatar,
    },
  });
}

export async function writeAlbum(tx: Prisma.TransactionClient, metadata: AlbumMetadata<'withStandardizedId'>): Promise<Album> {
  const cachedCoverImage
    = !isNil(metadata.coverImage)
      ? await writeGenericCache(metadata.coverImage.data, metadata.coverImage.mimeType)
      : undefined;
  return await tx.album.upsert({
    where: {
      id: metadata.id,
    },
    create: {
      id: metadata.id,
      title: metadata.title,
      albumArtists: metadata.albumArtists ?? UNKNOWN_ARTIST_NAME,
      coverImagePath: cachedCoverImage,
    },
    update: {
      title: metadata.title,
      albumArtists: metadata.albumArtists ?? UNKNOWN_ARTIST_NAME,
      coverImagePath: cachedCoverImage,
    },
  });
}

export async function assignSongToAlbum(tx: Prisma.TransactionClient, song: Song, album: Album, knownPosition?: number): Promise<void> {
  const maxPositionInCurrentAlbum = max(
    (await tx.song.findMany(
      { where: { albumId: album.id }, select: { positionInAlbum: true } },
    )).map(song => song.positionInAlbum),
  ) ?? -1;
  const positionInAlbum = knownPosition ?? (maxPositionInCurrentAlbum + 1);
  await tx.song.update({
    where: { id: song.id },
    data: {
      albumId: album.id,
      positionInAlbum,
    },
  });
}

export async function writeSong(tx: Prisma.TransactionClient, providerId: ProviderId, token: ProviderToken, metadata: MusicMetadata<'withStandardizedId'>): Promise<Song> {
  const artists = await Promise.all(metadata.artists.map(async artist => writeArtist(tx, artist)));
  const cachedCoverImagePath = metadata.coverImage ? await writeGenericCache(metadata.coverImage.data, metadata.coverImage.mimeType) : undefined;

  const song = await tx.song.upsert({
    where: { id: metadata.id },
    create: {
      id: metadata.id,
      providerId,
      providerToken: token,
      title: metadata.title,
      length: metadata.length,
      coverImagePath: cachedCoverImagePath,
      sourceUrl: metadata.sourceUrl,
      artists: { connect: artists },
    },
    update: {
      providerId,
      providerToken: token,
      title: metadata.title,
      length: metadata.length,
      coverImagePath: cachedCoverImagePath,
      sourceUrl: metadata.sourceUrl,
      artists: { set: artists },
    },
  });
  if (!isNil(metadata.album)) {
    const album = await writeAlbum(tx, metadata.album);
    await assignSongToAlbum(tx, song, album, metadata.album.positionInAlbum);
  }
  return song;
}

type SyncOperation = {
  type: 'add' | 'update'
  id: SongId
  providerId: ProviderId
  token: ProviderToken
  metadata: MusicMetadata<'withStandardizedId'>
} | {
  type: 'remove'
  id: SongId
};

/**
 * Music Metadata Standardization
 *
 * - Standardize the id of the song, artists, and album.
 * - For this we hash the original id provided by the provider and the provider class id.
 * - This is done to ensure that the id is unique and consistent across providers.
 *
 * Maybe TODO: make this function pure (accept Metadata<'withOriginalId'> and return Metadata<'withStandardizedId'>)
 */
async function getStandardizedMusicMetadata(provider: PipraMusicProvider, token: ProviderToken): Promise<MusicMetadata<'withStandardizedId'>> {
  const standarizeId = (input: string): Uuid => generateUUIDFromString([input, provider.classId]);
  const metadata = await provider.fetchMetadata(token, writeMusicCache);
  metadata.id = standarizeId(metadata.id);
  metadata.artists.forEach(ar => ar.id = standarizeId(ar.id));
  if (metadata.album) {
    metadata.album.id = standarizeId(metadata.album.id);
  }
  return metadata as unknown as MusicMetadata<'withStandardizedId'>;
}

export function getProviderFromPrismaRecord(provider: MusicProvider): PipraMusicProvider {
  const ProviderClass = allProviders.get(provider.classId as ProviderClassId);
  if (ProviderClass) {
    return new ProviderClass(provider.id as ProviderId, provider.options as GenericMusicProviderOption);
  }
  throw new Error(`Provider class ${provider.classId} not found. Is it properly registered?`);
}

export async function syncRegistry(callerClientId: ClientId) {
  const operations: SyncOperation[] = [];
  const providers = (await prisma.musicProvider.findMany()).map(getProviderFromPrismaRecord);
  const tokensByProviderSnapshot = (await Promise.all(
    providers.map(async (provider) => {
      const tokens = await provider.listFiles();
      return tokens.map(token => ({ provider, token }));
    }),
  )).flat();
  const notifyProgress = (progress: number) => sendEvent(callerClientId, 'syncProgress', {
    current: progress,
    total: tokensByProviderSnapshot.length,
  });
  let syncedCount = 0;

  const currentSongs = await prisma.song.findMany();
  for (const item of currentSongs) {
    if (isNil(tokensByProviderSnapshot.find(({ provider, token }) => provider.id === item.providerId && token === item.providerToken))) {
      operations.push({ type: 'remove', id: item.id as SongId });
    }
  }

  for (const { provider, token } of tokensByProviderSnapshot) {
    syncedCount++;
    notifyProgress(syncedCount);

    const maybeExistingSong = currentSongs.find(song => song.providerToken === token && song.providerId === provider.id);
    if (!isNil(maybeExistingSong)) {
      const shouldRefetch = await provider.shouldInvalidateCache(token, maybeExistingSong.updatedAt);
      if (shouldRefetch) {
        const metadata = await getStandardizedMusicMetadata(provider, token);
        operations.push({ type: 'remove', id: maybeExistingSong.id as SongId });
        operations.push({ type: 'add', id: metadata.id as SongId, providerId: provider.id, token, metadata });
      }
    }
    else {
      const metadata = await getStandardizedMusicMetadata(provider, token);
      operations.push({ type: 'add', id: metadata.id as SongId, providerId: provider.id, token, metadata });
    }
  }

  /**
   * Reconciliation
   *
   * Why do we need this?
   * - A file may be moved (removed under a token and re-added under another).
   *   - In this case, try to update the song in place instead of deleting and re-adding
   *   - This way we can keep the songId references intact.
   *   - For this we need: Remove + Add = Update
   * - A file may be deleted (and its token is taken by a different file).
   *   - For this we just return the remove operation.
   * - A file may be added (with a new token).
   *   - For this we (typically) just return the add operation.
   *   - If multiple add operations are found for the same id, we keep the last one.
   *     - For this we need: Add + Add = Add (the last one)
   *
   * Summary: Operation reconciliation rules
   * - Remove + Add = Update
   * - Add + Add = Add
   * - Update + Add = Update
   */
  const opsById = Object.values(groupBy(operations, it => it.id));
  const finalOperations = opsById.map(it => it.reduce((prev, curr) => {
    if (curr.type === 'add' && (prev.type === 'remove' || prev.type === 'update')) {
      return {
        ...curr,
        type: 'update',
      };
    }
    else if (curr.type === 'add' && prev.type === 'add') {
      return curr;
    }
    else {
      return prev;
    }
  }));

  await prisma.$transaction(async (tx) => {
    for (const op of finalOperations) {
      if (op.type === 'remove') {
        await tx.song.delete({ where: { id: op.id } });
      }
      else if (op.type === 'update' || op.type === 'add') {
        await writeSong(tx, op.providerId, op.token, op.metadata);
      }
    }
  });
}
export interface PrismaPagination<T extends Uuid> {
  limit: number
  cursor?: T
}

export async function getAllSongs(prismaPagniation: PrismaPagination<SongId>): Promise<SongOutput[]> {
  const { limit, cursor } = prismaPagniation;
  const songs = await prisma.song.findMany({
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: {
      artists: true,
      album: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
  return songs.map(it => SongOutputSchema.parse(it));
};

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
