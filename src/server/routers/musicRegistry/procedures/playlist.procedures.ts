import type { PlaylistId, UserId } from '~pipra/types/branded';
import { z } from 'zod';
import prisma from '~pipra/server/lib/prisma';
import { infiniteQueryProcedure, protectedProcedure } from '~pipra/server/lib/trpc';
import { isUuid } from '~pipra/types/branded';
import { PlaylistSchema } from '~pipraPrisma/generated/zod';

const ManyPlaylistOutputSchema = z.object({
  id: z.custom<PlaylistId>(isUuid),
  name: z.string(),
  ownerId: z.custom<UserId>(isUuid),
});

const PlaylistOutputSchema = PlaylistSchema;

export const getManyPlaylists = infiniteQueryProcedure('playlist', ManyPlaylistOutputSchema);

export const getPlaylist = protectedProcedure
  .input(z.object({
    id: z.custom<PlaylistId>(isUuid),
  }))
  .output(PlaylistOutputSchema.nullable())
  .query(async ({ input }) => {
    const { id } = input;
    const result = await prisma.playlist.findUnique({
      where: { id },
    });
    return result ?? null;
  });
