import type { PrismaPagination } from '~pipra/server/lib/musicRegistry';
import type { PlaylistId, SongId, UserId } from '~pipra/types/branded';
import { isNil } from 'lodash-es';
import { z } from 'zod';
import { convertPlaylistForOutput, getAllPlaylists, getPlaylist } from '~pipra/server/lib/musicRegistry/playlist';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { isUuid } from '~pipra/types/branded';

export const PlaylistOutputSchema = z.object({
  id: z.custom<PlaylistId>(isUuid),
  name: z.string(),
  ownerId: z.custom<UserId>(isUuid),
  ownerName: z.string(),
  coverSongId: z.custom<SongId>(isUuid),
  songCount: z.number(),
});

export type PlaylistOutput = z.infer<typeof PlaylistOutputSchema>;

export const getInfinitePlaylistsProcedure = protectedProcedure.input(z.object({
  limit: z.number().min(1).max(1000).default(10),
  cursor: z.custom<PlaylistId>(isUuid).optional(),
})).output(z.object({
  items: z.array(PlaylistOutputSchema),
  totalCount: z.number(),
  nextCursor: z.custom<PlaylistId>(isUuid).optional(),
})).query(async ({ input }) => {
  const pagination: PrismaPagination<PlaylistId> = input;
  const items = await getAllPlaylists(pagination);
  const totalCount = await prisma.playlist.count();

  let nextCursor: PlaylistId | undefined;
  if (items.length > pagination.limit) {
    const nextItem = items.pop();
    nextCursor = nextItem!.id;
  }
  return {
    items,
    nextCursor,
    totalCount,
  };
});

export const getPlaylistProcedure = protectedProcedure
  .input(z.object({
    id: z.custom<PlaylistId>(isUuid),
  }))
  .output(PlaylistOutputSchema.nullable())
  .query(async ({ input }) => {
    return getPlaylist(input.id);
  });

export const createPlaylistProcedure = protectedProcedure
  .input(z.object({
    name: z.string(),
    description: z.string(),
  }))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input, ctx }) => {
    const { name, description } = input;
    const result = await prisma.playlist.create({
      data: {
        name,
        description,
        owner: {
          connect: { id: ctx.session.user.id },
        },
      },
      include: {
        songs: true,
        owner: true,
      },
    });
    return convertPlaylistForOutput(result);
  });

export const deletePlaylistProcedure = protectedProcedure
  .input(z.custom<PlaylistId>(isUuid))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => {
    const result = await prisma.playlist.delete({
      where: { id: input },
      include: { songs: true, owner: true },
    });
    return convertPlaylistForOutput(result);
  });

export const addSongsToPlaylistProcedure = protectedProcedure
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
    const result = await prisma.playlist.findUnique({
      where: { id: playlistId },
      include: { songs: true, owner: true },
    });
    if (isNil(result)) {
      throw new Error('Playlist not found');
    }
    return convertPlaylistForOutput(result);
  });
