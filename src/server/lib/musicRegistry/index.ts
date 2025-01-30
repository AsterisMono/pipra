import type { GenericMusicProviderOption, PipraMusicProvider } from '~pipra/server/lib/musicProvider';
import type { ProviderClassId, ProviderId } from '~pipra/types/branded';
import { BILIBILI_PROVIDER_CLASS, LOCAL_PROVIDER_CLASS, YOUTUBE_PROVIDER_CLASS } from '~pipra/constants';
import { LocalMusicProvider } from '~pipra/server/lib/musicProvider/localMusicProvider';
import { createYtdlpMusicProvider } from '~pipra/server/lib/musicProvider/ytdlpMusicProvider';

type MusicProviderConstructor = new (id: ProviderId, options: GenericMusicProviderOption) => PipraMusicProvider;

export const allProviders = new Map<ProviderClassId, MusicProviderConstructor>([
  [LOCAL_PROVIDER_CLASS, LocalMusicProvider],
  [YOUTUBE_PROVIDER_CLASS, createYtdlpMusicProvider(videoId => `https://www.youtube.com/watch?v=${videoId}`, YOUTUBE_PROVIDER_CLASS)],
  [BILIBILI_PROVIDER_CLASS, createYtdlpMusicProvider(videoId => `https://www.bilibili.com/video/${videoId}`, BILIBILI_PROVIDER_CLASS)],
]);
