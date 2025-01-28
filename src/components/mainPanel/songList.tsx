import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { QueryInfiniteSongsArg } from '~pipra/server/routers/musicRegistry/procedures/song.procedures';
import { skipToken } from '@tanstack/react-query';
import { isNil } from 'lodash-es';
import { ListPlus, Play } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { SongContextMenu } from '~pipra/components/SongContextMenu';
import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar';
import { Button } from '~pipra/components/ui/button';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '~pipra/components/ui/table';
import { apiSongCoverImage } from '~pipra/constants';
import { trpc } from '~pipra/lib/trpc';
import { formatMmSs } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';
import { SongItem } from '../musicItem/SongItem';

interface SongListHeaderProps {
  type: 'playlist' | 'album' | 'all' | 'artist'
  title?: string
  coverImageSrc?: string
  totalCount?: number
  totalLength?: number
  authorAvatarSrc?: string
  authorName?: string
  allAction: (action: 'replaceCurrentSong' | 'appendToQueue') => void
}

function SongListHeader({ type, title, coverImageSrc, totalCount, totalLength, authorAvatarSrc, authorName, allAction }: SongListHeaderProps) {
  const loaded = !isNil(title) && !isNil(coverImageSrc) && !isNil(totalCount) && !isNil(totalLength);
  return (
    <div className="flex flex-row gap-4 px-6 pt-6 pb-4">
      {loaded
        ? (
            <Avatar
              className="h-48 w-48 rounded-sm"
            >
              <AvatarImage src={coverImageSrc} />
              <AvatarFallback className="rounded-none">{title.charAt(0)}</AvatarFallback>
            </Avatar>
          )
        : <Skeleton className="h-48 w-48 rounded-sm" />}
      <div className="flex flex-col justify-end gap-2 mb-2">
        {loaded
          ? (type !== 'all' && <div className="text-sm tracking-wider text-muted-foreground">{type.at(0)?.toUpperCase() + type.slice(1)}</div>)
          : <Skeleton className="h-4 w-16 mb-1" />}
        {loaded ? (<div className="text-6xl font-bold">{title}</div>) : <Skeleton className="h-12 w-72 mb-2" />}
        <div className="flex flex-row gap-2 items-center mt-1">
          {loaded
            ? (
                <Button variant="default" className="rounded-full w-10 h-10" onClick={() => allAction('replaceCurrentSong')}>
                  <Play fill="black" />
                </Button>
              )
            : <Skeleton className="rounded-full w-10 h-10" />}
          {loaded
            ? (
                <Button variant="link" className="w-10 h-10 rounded-full" onClick={() => allAction('appendToQueue')}>
                  <ListPlus />
                </Button>
              )
            : <Skeleton className="w-10 h-10 rounded-full" />}
          {loaded
            ? authorName && (
              <Avatar className="h-6 w-6 rounded-full">
                <AvatarImage src={authorAvatarSrc} />
                <AvatarFallback className="text-xs">{authorName?.charAt(0)}</AvatarFallback>
              </Avatar>
            )
            : <Skeleton className="h-6 w-6 rounded-full" />}
          {loaded
            ? (
                <span className="text-sm text-muted-foreground tracking-wide">
                  {authorName && (
                    <span className="font-semibold text-foreground">
                      {authorName}
                    </span>
                  )}
                  {authorName && ` • `}
                  {totalCount}
                  {' items • '}
                  {formatMmSs(totalLength)}
                </span>
              )
            : <Skeleton className="w-32 h-4" />}
        </div>
      </div>
    </div>
  );
}

function SongTableItem({ song, index }: { song: SongOutput, index: number }) {
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);
  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <TableRow onDoubleClick={() => replaceCurrentSong(song.id)} className="group/container">
          <TableCell className="font-medium text-muted-foreground text-center">{index + 1}</TableCell>
          <TableCell>
            <SongItem song={song} />
          </TableCell>
          <TableCell className="text-muted-foreground">{song.album?.title}</TableCell>
          <TableCell className="text-right text-muted-foreground">{formatMmSs(song.length)}</TableCell>
        </TableRow>
      </ContextMenuTrigger>
      <SongContextMenu song={song} />
    </ContextMenu>
  );
}

function SongTableItemSkeleton({ ref }: { ref?: React.Ref<HTMLTableRowElement> }) {
  return (
    <TableRow ref={ref}>
      <TableCell className="font-medium text-muted-foreground text-center">
        <Skeleton className="h-4 w-4 mx-auto" />
      </TableCell>
      <TableCell>
        <div className="flex flex-row gap-4">
          <Skeleton className="h-12 w-12" />
          <div className="flex-1 min-w-0 flex flex-col justify-center gap-2">
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-3 w-16" />
          </div>
        </div>
      </TableCell>
      <TableCell className="text-muted-foreground">
        <Skeleton className="h-4 w-16" />
      </TableCell>
      <TableCell className="text-right text-muted-foreground">
        <Skeleton className="h-4 w-12 ml-auto" />
      </TableCell>
    </TableRow>
  );
}

function SongListCaptionFooter({ title, totalCount, totalLength }: Pick<SongListHeaderProps, 'title' | 'totalCount' | 'totalLength'>) {
  const loaded = !isNil(title) && !isNil(totalCount) && !isNil(totalLength);
  return loaded
    ? (
        <TableCaption className="tracking-wider">
          {title}
          {' • '}
          {totalCount}
          {' items • '}
          {formatMmSs(totalLength)}
        </TableCaption>
      )
    : (
        <TableCaption className="tracking-wider">
          <Skeleton className="h-4 w-48" />
        </TableCaption>
      );
}

export function SongList(props: {
  query: QueryInfiniteSongsArg
}) {
  const { query } = props;
  const { data, fetchNextPage, hasNextPage } = trpc.musicRegistry.queryInfiniteSongs.useInfiniteQuery({
    query,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });
  const { data: playlist } = trpc.musicRegistry.getPlaylist.useQuery(query.type === 'playlist' && query.playlistId ? { id: query.playlistId } : skipToken);

  const { ref, inView } = useInView();

  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const appendMany = usePipraPlaybackState(state => state.appendMany);

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage]);

  const utils = trpc.useUtils();

  const allAction = useCallback(async (action: 'replaceCurrentSong' | 'appendToQueue') => {
    const ids = await utils.musicRegistry.queryInfiniteSongs.fetch({
      query,
      limit: 1000,
    });
    if (action === 'replaceCurrentSong') {
      replaceQueue(ids.items.map(song => song.id));
    }
    else {
      appendMany(ids.items.map(song => song.id));
    }
  }, [utils.musicRegistry.queryInfiniteSongs, replaceQueue, appendMany, query]);

  const headerFooterProps = {
    type: query.type,
    title: {
      all: 'All Songs',
      playlist: playlist?.name,
      album: 'Album TODO',
      artist: 'Artist TODO',
    }[query.type],
    coverImageSrc: data ? apiSongCoverImage(data?.pages[0]?.items[0].id) : undefined,
    totalCount: data?.pages[0]?.totalCount,
    totalLength: data?.pages[0]?.totalLength,
    authorName: playlist?.ownerName,
    allAction,
  } satisfies SongListHeaderProps;

  return (
    <div className="pb-8">
      <SongListHeader {...headerFooterProps} />
      <div className="px-6">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[48px] text-center">#</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Album</TableHead>
              <TableHead className="text-right">Length</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data?.pages.flatMap(page => page.items).map((song, index) => (
              <SongTableItem key={song.id} song={song} index={index} />
            ))}
            {hasNextPage && <SongTableItemSkeleton ref={ref} />}
          </TableBody>
          {!hasNextPage && <SongListCaptionFooter {...headerFooterProps} />}
        </Table>
      </div>
    </div>
  );
}
