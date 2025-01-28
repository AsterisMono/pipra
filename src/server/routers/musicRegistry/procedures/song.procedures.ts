import type { Prisma } from '@prisma/client';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { PrismaPagination } from '~pipra/types/utilTypes';
import { TRPCError } from '@trpc/server';
import { isNil } from 'lodash-es';
import { z } from 'zod';
import { getSongsByPlaylist } from '~pipra/server/lib/musicRegistry/playlist/playlist.service';
import { SongOutputSchema } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { getAllSongs } from '~pipra/server/lib/musicRegistry/song/song.service';
import prisma from '~pipra/server/lib/prisma';
import { protectedProcedure } from '~pipra/server/lib/trpc';
import { type AlbumId, type ArtistId, isUuid, type PlaylistId, type SongId } from '~pipra/types/branded';

export const getSongProcedure = protectedProcedure
  .input(z.object({
    id: z.custom<SongId>(isUuid),
  }))
  .output(SongOutputSchema)
  .query(async ({ input }) => {
    const { id } = input;
    const result = await prisma.song.findUnique({ where: { id }, include: { artists: true, album: true } }).then(song => SongOutputSchema.parse(song));
    if (isNil(result)) {
      throw new TRPCError({ code: 'NOT_FOUND', message: 'Song not found' });
    }
    return result;
  });

export const queryInfiniteSongsArgSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('playlist'), playlistId: z.custom<PlaylistId>(isUuid) }),
  z.object({ type: z.literal('album'), albumId: z.custom<AlbumId>(isUuid) }),
  z.object({ type: z.literal('artist'), artistId: z.custom<ArtistId>(isUuid) }),
  z.object({ type: z.literal('all') }),
]);

export type queryInfiniteSongsArg = z.infer<typeof queryInfiniteSongsArgSchema>;

export const queryInfiniteSongsProcedure = protectedProcedure
  .input(z.object({
    query: queryInfiniteSongsArgSchema,
    limit: z.number().min(0).max(1000).default(10),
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
