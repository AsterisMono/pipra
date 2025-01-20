import type { Readable } from 'node:stream';
import type { MusicMetadata } from '~pipra/server/lib/musicProvider';
import { Buffer } from 'node:buffer';
import { spawn } from 'node:child_process';
import axios from 'axios';
import shellExec from 'shell-exec';

export interface Ytdlp {
  getStream: (videoId: string) => Readable
  getMetadata: (videoId: string) => Promise<MusicMetadata<'withOriginalId'>>
}

export function mkYtdlp(urlTemplate: (videoId: string) => string): Ytdlp {
  return {
    getStream: (videoId: string) => {
      const ytDlp = spawn('yt-dlp', [
        '-f',
        'bestaudio', // Get the best audio format
        '--audio-format',
        'mp3', // Convert to MP3
        '-o',
        '-', // Output to stdout
        urlTemplate(videoId),
      ], {
        stdio: ['ignore', 'pipe', 'inherit'], // Only pipe stdout
      });

      if (!ytDlp.stdout) {
        throw new Error('Failed to get yt-dlp stdout');
      }

      return ytDlp.stdout; // Return the Readable stream
    },
    getMetadata: async (videoId: string) => {
      // Fetch metadata
      const ytdlpResult = await shellExec(`yt-dlp -j ${urlTemplate(videoId)}`);
      const metadata = JSON.parse(ytdlpResult.stdout.replaceAll('\n', '')) as {
        uploader: string
        uploader_id: string
        duration: number
        title: string
        id: string
        thumbnail: string
      };

      // Fetch thumbnail
      const thumbnailResponse = await axios.get(metadata.thumbnail, { responseType: 'arraybuffer' });
      const thumbnailBuffer = Buffer.from(thumbnailResponse.data, 'binary');
      const thumbnailMimeType = thumbnailResponse.headers['content-type'];

      return {
        id: videoId,
        title: metadata.title,
        artists: [{
          id: metadata.uploader_id,
          name: metadata.uploader,
        }],
        length: metadata.duration,
        coverImage: {
          data: thumbnailBuffer,
          mimeType: thumbnailMimeType,
        },
        sourceUrl: urlTemplate(videoId),
      };
    },
  };
}
