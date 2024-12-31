import type { MusicMetadata } from '~pipra/server/lib/musicProvider';
import type { AbsolutePath } from '~pipra/types/branded';
import { Buffer } from 'node:buffer';
import path from 'node:path';
import { isNil } from 'lodash-es';
import { parseFile } from 'music-metadata';
import { UNKNOWN_ARTIST_NAME } from '~pipra/constants';

export async function parseFileTagMetadata(audioFilePath: AbsolutePath): Promise<MusicMetadata<'withOriginalId'>> {
  const metadata = await parseFile(audioFilePath);
  if (isNil(metadata.format.duration)) {
    throw new Error('Metadata is broken');
  }
  const title = metadata.common.title ?? path.parse(audioFilePath).name;
  const albumTitle = metadata.common.album;
  const artistString = metadata.common.artists?.join(',') ?? UNKNOWN_ARTIST_NAME;
  const coverImage = !isNil(metadata.common.picture?.[0])
    ? {
        mimeType: metadata.common.picture[0].format,
        data: Buffer.from(metadata.common.picture[0].data),
      }
    : undefined;
  return {
    id: `${title} - ${albumTitle} - ${artistString}`,
    length: metadata.format.duration,
    title,
    artists: (metadata.common.artists ?? [UNKNOWN_ARTIST_NAME]).map(
      ar => ({
        name: ar,
        id: ar,
      }),
    ),
    album: albumTitle
      ? {
          id: albumTitle,
          title: albumTitle,
          albumArtists: metadata.common.albumartistsort ?? UNKNOWN_ARTIST_NAME,
        }
      : undefined,
    coverImage,
  } satisfies MusicMetadata<'withOriginalId'>;
}
