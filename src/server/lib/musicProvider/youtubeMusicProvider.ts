import type { Readable } from 'node:stream';
import type { CacheWriter, GenericMusicProviderOption, MusicMetadata } from '~pipra/server/lib/musicProvider';
import type { ProviderClassId, ProviderId, ProviderToken } from '~pipra/types/branded';
import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import { promises as fs } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import axios from 'axios';
import shellExec from 'shell-exec';
import { z } from 'zod';
import { SUPPORTED_FILE_EXT, YOUTUBE_PROVIDER_CLASS } from '~pipra/constants';
import { PipraMusicProvider } from '~pipra/server/lib/musicProvider';
/**
 * Get a Readable stream of the best audio from a YouTube video using yt-dlp.
 * @param videoId The YouTube video ID.
 * @returns A Readable stream of the audio.
 */
function getYouTubeMp3Stream(videoId: string): Readable {
  const ytDlp = spawn('yt-dlp', [
    '-f',
    'bestaudio', // Get the best audio format
    '--audio-format',
    'mp3', // Convert to MP3
    '-o',
    '-', // Output to stdout
    `https://www.youtube.com/watch?v=${videoId}`,
  ], {
    stdio: ['ignore', 'pipe', 'inherit'], // Only pipe stdout
  });

  if (!ytDlp.stdout) {
    throw new Error('Failed to get yt-dlp stdout');
  }

  return ytDlp.stdout; // Return the Readable stream
}

/**
 * Fetch metadata (title, uploader, and length) for a YouTube video.
 * @param videoId The YouTube video ID.
 * @returns A promise that resolves with the metadata.
 */
async function fetchYouTubeMetadata(videoId: string): Promise<MusicMetadata<'withOriginalId'>> {
  const tempDir = tmpdir();
  const thumbnailPath = join(tempDir, 'pipra-tmp', `${videoId}.jpg`);
  try {
    // Fetch metadata
    const ytDlp = await shellExec([`yt-dlp -j https://www.youtube.com/watch?v=${videoId}`]);
    const metadata = JSON.parse(ytDlp.stdout.replaceAll('\n', '')) as {
      channel: string
      channel_id: string
      duration: number
      title: string
      id: string
      thumbnail: string
    };

    // Fetch thumbnail
    const thumbnailResponse = await axios.get(metadata.thumbnail, { responseType: 'arraybuffer' });
    const thumbnailBuffer = Buffer.from(thumbnailResponse.data, 'binary');

    return {
      id: videoId,
      title: metadata.title,
      artists: [{
        id: metadata.channel_id,
        name: metadata.channel,
      }],
      length: metadata.duration,
      coverImage: {
        data: thumbnailBuffer,
        mimeType: 'image/webp',
      },
    };
  }
  catch (error) {
    // Clean up on error
    await fs.unlink(thumbnailPath).catch(() => {});
    throw error;
  }
}

const YoutubeMusicProviderOptionSchema = z.object({
  videoIds: z.array(z.string()),
});

export class YoutubeMusicProvider extends PipraMusicProvider {
  options: z.infer<typeof YoutubeMusicProviderOptionSchema>;
  constructor(id: ProviderId, options: GenericMusicProviderOption) {
    super(id, options);
    this.options = YoutubeMusicProviderOptionSchema.parse(options);
  }

  classId = YOUTUBE_PROVIDER_CLASS as ProviderClassId;

  override async listFiles(): Promise<ProviderToken[]> {
    return this.options.videoIds as ProviderToken[];
  }

  override async open(token: ProviderToken): Promise<{ stream: Readable, fileExt: SUPPORTED_FILE_EXT }> {
    return {
      stream: getYouTubeMp3Stream(token),
      fileExt: '.mp3',
    };
  }

  override async shouldInvalidateCache(token: ProviderToken, lastUpdatedAt: Date): Promise<boolean> {
    return true;
  }

  override async fetchMetadata(token: ProviderToken, _cacheWriter: CacheWriter): Promise<MusicMetadata<'withOriginalId'>> {
    return await fetchYouTubeMetadata(token);
  }
}
