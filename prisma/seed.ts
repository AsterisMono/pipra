import { PrismaClient } from '@prisma/client';
import { BILIBILI_PROVIDER_CLASS, LOCAL_PROVIDER_CLASS, UNKNOWN_ALBUM_ID, UNKNOWN_ALBUM_TITLE, UNKNOWN_ARTIST_ID, UNKNOWN_ARTIST_NAME, YOUTUBE_PROVIDER_CLASS } from '~pipra/constants';
import { ENV } from '~pipra/server/utils/env';

const prisma = new PrismaClient();

(async () => {
  await prisma.user.create({
    data: {
      userName: 'admin',
      passwordHash: // "admin"
        '91066a986c1e2e91ddb4dee37ac25f698ddcae89f33c7589550fba3da1f50d63845c1bff4d368262cb4b2bca840cbd98a037687628f22fef7afdb259af0a4169.d9ea871f89b7be06d05ac13c2762c8c5',
      displayName: 'Admin',
      role: 'ADMIN',
    },
  });

  await prisma.musicProvider.createMany({
    data: [
      {
        classId: LOCAL_PROVIDER_CLASS,
        options: {
          root: ENV.MUSIC_DIR,
        },
      },
      {
        classId: YOUTUBE_PROVIDER_CLASS,
        options: {
          videoIds: ['dQw4w9WgXcQ', 'gFVC0p4lknw'],
        },
      },
      {
        classId: YOUTUBE_PROVIDER_CLASS,
        options: {
          videoIds: ['0scxODT68X4'],
        },
      },
      {
        classId: BILIBILI_PROVIDER_CLASS,
        options: {
          videoIds: ['BV1qDUPYKEzf'],
        },
      },
    ],
  });

  await prisma.album.create({
    data: {
      id: UNKNOWN_ALBUM_ID,
      title: UNKNOWN_ALBUM_TITLE,
      albumArtists: UNKNOWN_ARTIST_NAME,
    },
  });

  await prisma.artist.create({
    data: {
      id: UNKNOWN_ARTIST_ID,
      name: UNKNOWN_ARTIST_NAME,
    },
  });
})();
