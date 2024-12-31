import type { NextApiRequest, NextApiResponse } from 'next';
import type { ProviderToken } from '~pipra/types/branded';
import fs from 'node:fs';
import { stat } from 'node:fs/promises';
import { isNil } from 'lodash-es';
import mime from 'mime-types';
import { getProviderFromPrismaRecord } from '~pipra/server/lib/musicRegistry';
import { getMusicCache, writeMusicCache } from '~pipra/server/lib/musicRegistry/cacheManager';
import prisma from '~pipra/server/lib/prisma';
import { getSession } from '~pipra/server/lib/trpc';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { session } = await getSession(req);

  if (isNil(session)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const songId = req.query.songId as string;

  const song = await prisma.song.findUnique({
    where: { id: songId },
    include: { provider: true },
  });

  if (isNil(song)) {
    return res.status(404).json({ error: 'Song not found' });
  }

  const provider = getProviderFromPrismaRecord(song.provider);

  let cache = await getMusicCache(provider, song.providerToken as ProviderToken);

  const range = req.headers.range;

  if (isNil(cache)) {
    /**
     * No cache available.
     * This means we need to immediately start caching and try to return a fresh stream if possible.
     * Sadly we can't immediately support range requests in this case.. but consecutive requests WILL hit a cache.
     */
    if (range) {
      cache = await writeMusicCache(provider, song.providerToken as ProviderToken);
    }
    else {
      // Kick off caching for later use.
      void writeMusicCache(provider, song.providerToken as ProviderToken);

      const { stream, fileExt } = await provider.open(song.providerToken as ProviderToken);

      /**
       * Chunked transfer is used when the content length is unknown.
       */
      res.setHeader('Transfer-Encoding', 'chunked');
      res.setHeader('Content-Type', mime.lookup(fileExt) || 'audio/mpeg');

      stream.pipe(res);
    }
  }
  else {
    const stats = await stat(cache.path);
    const mimeType = mime.lookup(cache.path) || 'audio/mpeg';

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = Number.parseInt(parts[0], 10);
      const end = parts[1] ? Number.parseInt(parts[1], 10) : stats.size - 1;

      res.setHeader('Content-Range', `bytes ${start}-${end}/${stats.size}`);
      res.setHeader('Content-Length', end - start + 1);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Content-Type', mimeType);
      res.status(206);

      const stream = fs.createReadStream(cache.path, { start, end });
      stream.pipe(res);
    }
    else {
      res.setHeader('Content-Length', stats.size);
      res.setHeader('Content-Type', mimeType);
      res.setHeader('Accept-Ranges', 'bytes');

      const stream = fs.createReadStream(cache.path);
      stream.pipe(res);
    }
  }
}

export const config = {
  api: {
    responseLimit: false,
  },
};
