import type { NextApiRequest, NextApiResponse } from 'next';
import fs from 'node:fs';
import { isNil } from 'lodash-es';
import mime from 'mime-types';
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
  });

  if (isNil(song)) {
    return res.status(404).json({ error: 'Song not found' });
  }

  const imagePath = song.coverImagePath;

  if (isNil(imagePath)) {
    return res.status(404).json({ error: 'Cover image not found' });
  }

  const mimeType = mime.lookup(imagePath) || 'image/jpeg';

  res.setHeader('Content-Type', mimeType);

  const image = await fs.promises.readFile(imagePath);
  res.send(image);
}

export const config = {
  api: {
    responseLimit: false,
  },
};
