import type { PlaylistId, SongId, UserId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { z } from 'zod';
import prisma from '~pipra/server/lib/prisma';
import { infiniteQueryProcedure, protectedProcedure } from '~pipra/server/lib/trpc';
import { isUuid } from '~pipra/types/branded';
import { PlaylistCreateInputSchema, PlaylistSchema } from '~pipraPrisma/generated/zod';

const ManyPlaylistOutputSchema = z.object({
  id: z.custom<PlaylistId>(isUuid),
  name: z.string(),
  ownerId: z.custom<UserId>(isUuid),
});

const PlaylistOutputSchema = PlaylistSchema.extend({
  id: z.custom<PlaylistId>(isUuid),
});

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
    return isNil(result)
      ? null
      : {
          ...result,
          id: result.id as PlaylistId,
        };
  });

export const createPlaylist = protectedProcedure
  .input(PlaylistCreateInputSchema)
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => {
    const result = await prisma.playlist.create({ data: input });
    return {
      ...result,
      id: result.id as PlaylistId,
    };
  });

export const deletePlaylist = protectedProcedure
  .input(z.custom<PlaylistId>(isUuid))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => {
    const result = await prisma.playlist.delete({ where: { id: input } });
    return {
      ...result,
      id: result.id as PlaylistId,
    };
  });

export const addSongsToPlaylist = protectedProcedure
  .input(z.object({
    playlistId: z.custom<PlaylistId>(isUuid),
    songs: z.array(z.custom<SongId>(isUuid)),
  }))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => {
    const { songs, playlistId } = input;
    const currentMaxPosition = (await prisma.playlistSong.aggregate({
      _max: {
        positionInPlaylist: true,
      },
      where: {
        playlistId: input.playlistId,
      },
    }))._max.positionInPlaylist ?? 0;
    await prisma.playlistSong.createMany({
      data: songs.map((songId, index) => ({ songId, playlistId, positionInPlaylist: currentMaxPosition + index })),
    });
    const result = await prisma.playlist.findUnique({ where: { id: playlistId } });
    if (isNil(result)) {
      throw new Error('Playlist not found');
    }
    return {
      ...result,
      id: result.id as PlaylistId,
    };
  });
