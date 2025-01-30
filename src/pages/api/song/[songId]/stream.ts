import type { NextApiRequest, NextApiResponse } from 'next';
import type { ProviderToken } from '~pipra/types/branded';
import fs from 'node:fs';
import { stat } from 'node:fs/promises';
import { isNil } from 'lodash-es';
import mime from 'mime-types';
import { getMusicCache, writeMusicCache } from '~pipra/server/lib/musicRegistry/cacheManager/cacheManager.service';
import { getProviderFromPrismaRecord } from '~pipra/server/lib/musicRegistry/registryOperations.service';
import prisma from '~pipra/server/lib/prisma';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  // const { session } = await getSession(req);

  // if (isNil(session)) {
  //   return res.status(401).json({ error: 'Unauthorized' });
  // }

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

  const cache = (await getMusicCache(provider, song.providerToken as ProviderToken)) ?? await writeMusicCache(provider, song.providerToken as ProviderToken);

  const stats = await stat(cache.path);
  const mimeType = mime.lookup(cache.path) || 'audio/mpeg';
  const range = req.headers.range;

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

export const config = {
  api: {
    responseLimit: false,
  },
};
