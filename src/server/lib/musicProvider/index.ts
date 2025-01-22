import type { MusicCache } from '@prisma/client';
import type { Buffer } from 'node:buffer';
import type { Readable } from 'node:stream';
import type { JsonValue } from 'type-fest';
import type { SUPPORTED_FILE_EXT } from '~pipra/constants';
import type { AbsolutePath, ProviderClassId, ProviderId, ProviderToken, Uuid } from '~pipra/types/branded';
import { parseFileTagMetadata } from '~pipra/server/lib/musicProvider/localMusicProvider/fileTagMetadataParser';

interface MetadataImage {
  mimeType: string
  data: Buffer
}

export interface MusicMetadata<T extends 'withOriginalId' | 'withStandardizedId'> {
  id: T extends 'withOriginalId' ? string : Uuid
  length: number
  title: string
  artists: ArtistMetadata<T>[]
  album?: AlbumMetadata<T>
  coverImage?: MetadataImage
  sourceUrl?: string
}

export interface ArtistMetadata<T extends 'withOriginalId' | 'withStandardizedId'> {
  id: T extends 'withOriginalId' ? string : Uuid
  name: string
  avatar?: MetadataImage
}

export interface AlbumMetadata<T extends 'withOriginalId' | 'withStandardizedId'> {
  id: T extends 'withOriginalId' ? string : Uuid
  title: string
  albumArtists?: string
  coverImage?: MetadataImage
  positionInAlbum?: number
}

export interface MusicStreamInfo {
  stream: Readable
  fileExt: SUPPORTED_FILE_EXT
}

export type CacheWriter = (provider: PipraMusicProvider, token: ProviderToken) => Promise<MusicCache>;

export type GenericMusicProviderOption = Record<string, JsonValue> | null;

export abstract class PipraMusicProvider {
  constructor(public readonly id: ProviderId, public readonly options: GenericMusicProviderOption) { }

  abstract classId: ProviderClassId;
  abstract listFiles(): Promise<ProviderToken[]>;
  abstract open(token: ProviderToken): Promise<MusicStreamInfo>;
  abstract shouldInvalidateCache(token: ProviderToken, lastUpdatedAt: Date): Promise<boolean>;
  async fetchMetadata(token: ProviderToken, cacheWriter: CacheWriter): Promise<MusicMetadata<'withOriginalId'>> {
    const cachedPath = await cacheWriter(this, token);
    return await parseFileTagMetadata(cachedPath.path as AbsolutePath);
  }
}
