import type { MusicCache } from '@prisma/client';
import type { Readable } from 'node:stream';
import type { PipraMusicProvider } from '~pipra/server/lib/musicProvider';
import type { ProviderToken } from '~pipra/types/branded';
import { Buffer } from 'node:buffer';
import { createWriteStream } from 'node:fs';
import path from 'node:path';
import mime from 'mime-types';
import { LocalMusicProvider } from '~pipra/server/lib/musicProvider/localMusicProvider';
import prisma from '~pipra/server/lib/prisma';
import { ENV } from '~pipra/server/utils/env';

export async function getMusicCache(provider: PipraMusicProvider, token: ProviderToken): Promise<MusicCache | null> {
  return await prisma.musicCache.findUnique({
    where: {
      provider_token: {
        providerId: provider.id,
        providerToken: token,
      },
    },
  });
}

export async function writeMusicCache(provider: PipraMusicProvider, token: ProviderToken): Promise<MusicCache> {
  let absolutePath: string;
  if (provider instanceof LocalMusicProvider) {
    absolutePath = provider.getAbsolutePath(token);
  }
  else {
    const { stream, fileExt } = await provider.open(token);
    absolutePath = await writeGenericCache(stream, fileExt);
  }
  return await prisma.musicCache.upsert({
    where: {
      provider_token: {
        providerId: provider.id,
        providerToken: token,
      },
    },
    update: {
      path: absolutePath,
    },
    create: {
      providerId: provider.id,
      providerToken: token,
      path: absolutePath,
    },
  });
}

export async function writeGenericCache(source: Buffer | Readable, mimeTypeOrFileExt: string): Promise<string> {
  const extWithoutDot = mimeTypeOrFileExt.startsWith('.') ? mimeTypeOrFileExt.slice(1) : mime.extension(mimeTypeOrFileExt);
  const randomFileName = `${crypto.randomUUID()}.${extWithoutDot}`;
  const absolutePath = path.join(ENV.CACHE_DIR, randomFileName);
  const writeStream = createWriteStream(absolutePath);

  if (Buffer.isBuffer(source)) {
    await new Promise<void>((resolve, reject) => {
      writeStream.write(source, (err) => {
        if (err)
          reject(err);
        else resolve();
      });
    });
  }
  else {
    await new Promise((resolve, reject) => {
      source.pipe(writeStream)
        .on('finish', resolve)
        .on('error', reject);
    });
  }

  return absolutePath;
}
