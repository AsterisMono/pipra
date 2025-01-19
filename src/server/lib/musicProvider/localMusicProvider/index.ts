import type { Readable } from 'node:stream';
import type { SUPPORTED_FILE_EXT } from '~pipra/constants';
import type { CacheWriter, GenericMusicProviderOption, MusicMetadata } from '~pipra/server/lib/musicProvider';
import type { AbsolutePath, ProviderClassId, ProviderId, ProviderToken } from '~pipra/types/branded';
import fs, { createReadStream } from 'node:fs';
import path from 'node:path';
import { glob } from 'glob';
import { LOCAL_PROVIDER_CLASS, SUPPORTED_FILE_TYPE_LIST } from '~pipra/constants';
import { PipraMusicProvider } from '~pipra/server/lib/musicProvider';
import { parseFileTagMetadata } from '~pipra/server/lib/musicProvider/localMusicProvider/fileTagMetadataParser';

export class LocalMusicProvider extends PipraMusicProvider {
  root: string;
  constructor(id: ProviderId, options: GenericMusicProviderOption) {
    super(id, options);
    this.root = options?.root as string;
  }

  classId = LOCAL_PROVIDER_CLASS as ProviderClassId;

  getAbsolutePath(relativePath: ProviderToken): string {
    return path.join(this.root, relativePath);
  }

  override async listFiles(): Promise<ProviderToken[]> {
    const fileList = await glob(`**/*.{${SUPPORTED_FILE_TYPE_LIST.join(',')}}`, {
      cwd: this.root,
    });
    return fileList as ProviderToken[];
  }

  override async open(token: ProviderToken): Promise<{ stream: Readable, fileExt: SUPPORTED_FILE_EXT }> {
    const absolutePath = this.getAbsolutePath(token);
    return {
      stream: createReadStream(absolutePath),
      fileExt: path.extname(absolutePath) as SUPPORTED_FILE_EXT,
    };
  }

  override async shouldInvalidateCache(token: ProviderToken, lastUpdatedAt: Date): Promise<boolean> {
    const absolutePath = this.getAbsolutePath(token);
    return fs.statSync(absolutePath).mtime > lastUpdatedAt;
  }

  override async fetchMetadata(token: ProviderToken, _cacheWriter: CacheWriter): Promise<MusicMetadata<'withOriginalId'>> {
    return parseFileTagMetadata(this.getAbsolutePath(token) as AbsolutePath);
  }
}
