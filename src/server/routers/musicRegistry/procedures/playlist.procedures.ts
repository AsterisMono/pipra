import type { PlaylistId, SongId } from '~pipra/types/branded';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { z } from 'zod';
import { AddSongsToPlaylistOutputSchema, PlaylistOutputSchema } from '~pipra/server/lib/musicRegistry/playlist/playlist.schema';
import { addSongsToPlaylist, createPlaylist, deletePlaylist, getPlaylist, insertSongsToPlaylist, isSongInPlaylist, queryPlaylists, removeSongsFromPlaylist, reorderPlaylistSongs } from '~pipra/server/lib/musicRegistry/playlist/playlist.service';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { isUuid } from '~pipra/types/branded';

export const getInfinitePlaylistsProcedure = protectedProcedure.input(z.object({
  queryString: z.string().optional(),
  limit: z.number().min(1).max(1000).default(10),
  cursor: z.custom<PlaylistId>(isUuid).optional(),
})).output(z.object({
  items: z.array(PlaylistOutputSchema),
  totalCount: z.number(),
  nextCursor: z.custom<PlaylistId>(isUuid).optional(),
})).query(async ({ input }) => {
  const pagination: PrismaPagination<PlaylistId> = input;
  const items = await queryPlaylists(pagination, input.queryString);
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
    return createPlaylist(name, description, ctx.session.user.id);
  });

export const deletePlaylistProcedure = protectedProcedure
  .input(z.custom<PlaylistId>(isUuid))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => {
    return deletePlaylist(input);
  });

export const addSongsToPlaylistProcedure = protectedProcedure
  .input(z.object({
    playlistId: z.custom<PlaylistId>(isUuid),
    songs: z.array(z.custom<SongId>(isUuid)),
  }))
  .output(AddSongsToPlaylistOutputSchema)
  .mutation(async ({ input }) => {
    const { songs, playlistId } = input;
    return addSongsToPlaylist(playlistId, songs);
  });

export const removeSongsFromPlaylistProcedure = protectedProcedure
  .input(z.object({
    playlistId: z.custom<PlaylistId>(isUuid),
    songs: z.array(z.custom<SongId>(isUuid)),
  }))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => removeSongsFromPlaylist(input.playlistId, input.songs));

export const isSongInPlaylistProcedure = protectedProcedure
  .input(z.object({
    playlistId: z.custom<PlaylistId>(isUuid),
    songId: z.custom<SongId>(isUuid),
  }))
  .output(z.boolean())
  .query(async ({ input }) => isSongInPlaylist(input.playlistId, input.songId));

export const reorderPlaylistSongsProcedure = protectedProcedure
  .input(z.object({
    playlistId: z.custom<PlaylistId>(isUuid),
    songIds: z.array(z.custom<SongId>(isUuid)),
    newPosition: z.number().min(0),
  }))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => {
    const { playlistId, songIds, newPosition } = input;
    return reorderPlaylistSongs(playlistId, songIds, newPosition);
  });

export const insertSongsToPlaylistProcedure = protectedProcedure
  .input(z.object({
    playlistId: z.custom<PlaylistId>(isUuid),
    songIds: z.array(z.custom<SongId>(isUuid)),
    position: z.number().min(0),
  }))
  .output(PlaylistOutputSchema)
  .mutation(async ({ input }) => insertSongsToPlaylist(input.playlistId, input.songIds, input.position));
