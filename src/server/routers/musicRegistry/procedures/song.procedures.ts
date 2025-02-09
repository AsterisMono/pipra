import type { Prisma } from '@prisma/client';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { z } from 'zod';
import { getSongsByAlbum } from '~pipra/server/lib/musicRegistry/album/album.service';
import { getSongsByArtist } from '~pipra/server/lib/musicRegistry/artist/artist.service';
import { getSongsByPlaylist } from '~pipra/server/lib/musicRegistry/playlist/playlist.service';
import { SongOutputSchema } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { getAllSongs, getManySongs, getSong } from '~pipra/server/lib/musicRegistry/song/song.service';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { type AlbumId, type ArtistId, isUuid, type PlaylistId, type SongId } from '~pipra/types/branded';

export const getSongProcedure = protectedProcedure
  .input(z.object({
    id: z.custom<SongId>(isUuid),
  }))
  .output(SongOutputSchema.nullable())
  .query(async ({ input }) => {
    return getSong(input.id);
  });

export const getManySongsProcedure = protectedProcedure
  .input(z.object({
    ids: z.array(z.custom<SongId>(isUuid)),
  }))
  .output(z.array(SongOutputSchema))
  .query(async ({ input }) => {
    return await getManySongs(input.ids);
  });

export const queryInfiniteSongsArgSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('playlist'), playlistId: z.custom<PlaylistId>(isUuid) }),
  z.object({ type: z.literal('album'), albumId: z.custom<AlbumId>(isUuid) }),
  z.object({ type: z.literal('artist'), artistId: z.custom<ArtistId>(isUuid) }),
  z.object({ type: z.literal('all') }),
]);

export type QueryInfiniteSongsArg = z.infer<typeof queryInfiniteSongsArgSchema>;

export const queryInfiniteSongsProcedure = protectedProcedure
  .input(z.object({
    query: queryInfiniteSongsArgSchema,
    limit: z.number().min(0).max(10000).default(10),
    cursor: z.custom<SongId>(isUuid).optional(),
  }))
  .output(z.object({
    items: z.array(SongOutputSchema),
    totalCount: z.number(),
    totalLength: z.number(),
    nextCursor: z.custom<SongId>(isUuid).optional(),
  }))
  .query(async ({ input }) => {
    const { limit, cursor, query } = input;
    const pagination: PrismaPagination<SongId> = { limit, cursor };

    let songs: SongOutput[];
    let songWhere: Prisma.Args<typeof prisma.song, 'findMany'>['where'];

    if (query.type === 'playlist') {
      songs = await getSongsByPlaylist(query.playlistId, pagination);
      songWhere = {
        asPlaylistSongs: {
          some: { playlistId: query.playlistId },
        },
      };
    }
    // TODO: Album/Artist query
    else if (query.type === 'all') {
      songs = await getAllSongs(pagination);
      songWhere = {};
    }
    else if (query.type === 'artist') {
      songs = await getSongsByArtist(query.artistId, pagination);
      songWhere = {
        artists: {
          some: { id: query.artistId },
        },
      };
    }
    else if (query.type === 'album') {
      songs = await getSongsByAlbum(query.albumId, pagination);
      songWhere = {
        albumId: query.albumId,
      };
    }
    else {
      throw new Error('notImplemented');
    }

    const total = await prisma.song.aggregate({
      _sum: {
        length: true,
      },
      _count: {
        id: true,
      },
      where: songWhere,
    });

    let nextCursor: typeof cursor;
    if (songs.length > limit) {
      const nextItem = songs.pop();
      nextCursor = nextItem!.id;
    }

    return {
      items: songs,
      nextCursor,
      totalCount: total._count.id,
      totalLength: total._sum.length ?? 0,
    };
  });
