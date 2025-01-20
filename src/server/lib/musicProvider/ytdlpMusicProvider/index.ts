import type { Readable } from 'node:stream';
import type { SUPPORTED_FILE_EXT } from '~pipra/constants';
import type { CacheWriter, GenericMusicProviderOption, MusicMetadata } from '~pipra/server/lib/musicProvider';
import type { Ytdlp } from '~pipra/server/lib/musicProvider/ytdlpMusicProvider/ytdlp';
import type { ProviderClassId, ProviderId, ProviderToken } from '~pipra/types/branded';
import { z } from 'zod';
import { PipraMusicProvider } from '~pipra/server/lib/musicProvider';
import { mkYtdlp } from '~pipra/server/lib/musicProvider/ytdlpMusicProvider/ytdlp';

const YtdlpMusicProviderOptionSchema = z.object({
  videoIds: z.array(z.string()),
});

export function createYtdlpMusicProvider(
  urlTemplate: (id: string) => string,
  providerClassId: ProviderClassId,
) {
  return class YtdlpMusicProvider extends PipraMusicProvider {
    override options: z.infer<typeof YtdlpMusicProviderOptionSchema>;
    ytdlp: Ytdlp;

    constructor(id: ProviderId, options: GenericMusicProviderOption) {
      super(id, options);
      this.options = YtdlpMusicProviderOptionSchema.parse(options);
      this.ytdlp = mkYtdlp(urlTemplate);
    }

    classId = providerClassId;

    override async listFiles(): Promise<ProviderToken[]> {
      return this.options.videoIds as ProviderToken[];
    }

    override async open(token: ProviderToken): Promise<{ stream: Readable, fileExt: SUPPORTED_FILE_EXT }> {
      return {
        stream: this.ytdlp.getStream(token),
        fileExt: '.mp3',
      };
    }

    override async shouldInvalidateCache(_token: ProviderToken, _lastUpdatedAt: Date): Promise<boolean> {
      return true;
    }

    override async fetchMetadata(token: ProviderToken, _cacheWriter: CacheWriter): Promise<MusicMetadata<'withOriginalId'>> {
      return await this.ytdlp.getMetadata(token);
    }
  };
}
