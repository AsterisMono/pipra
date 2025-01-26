import type { SongOutput } from '~pipra/server/routers/musicRegistry/musicRegistry.procedures';
import { ListPlus, Play } from 'lucide-react';
import { useCallback, useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { SongItemDisplay } from '~pipra/components/ItemDisplay';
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

interface SongsHeaderProps {
  coverSongs: SongOutput[]
  totalCount: number
  totalLength: number
  allAction: (action: 'replace' | 'append') => void
}

function SongsHeader({ coverSongs, totalCount, totalLength, allAction }: SongsHeaderProps) {
  const songCover = (song: SongOutput) => (
    <Avatar
      key={song.id}
      className="h-full w-full rounded-none"
    >
      <AvatarImage src={apiSongCoverImage(song.id)} />
      <AvatarFallback className="rounded-none">{song.title.charAt(0)}</AvatarFallback>
    </Avatar>
  );

  return (
    <div className="flex flex-row gap-4 px-6 pt-6 pb-4">
      <div className="grid grid-cols-2 grid-rows-2 h-48 w-48 rounded-sm overflow-hidden">
        {coverSongs.length > 0
          ? coverSongs.length < 4
            ? songCover(coverSongs[0])
            : coverSongs.slice(0, 4).map(song => songCover(song))
          : <Skeleton className="h-48 w-48 rounded-sm" />}
      </div>
      <div className="flex flex-col justify-end gap-2 mb-2">
        <div className="text-6xl font-bold">All Songs</div>
        <div className="flex flex-row gap-2 items-center">
          <Button variant="default" className="rounded-full w-10 h-10" onClick={() => allAction('replace')}>
            <Play fill="black" />
          </Button>
          <Button variant="link" className="w-10 h-10" onClick={() => allAction('append')}>
            <ListPlus />
          </Button>
          {totalCount > 0
            ? (
                <div className="text-sm text-muted-foreground tracking-wide">
                  {totalCount}
                  {' '}
                  Items •
                  {' '}
                  {formatMmSs(totalLength)}
                </div>
              )
            : (
                <Skeleton className="h-4 w-16" />
              )}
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
            <SongItemDisplay song={song} />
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

function SongsCaptionFooter({ totalCount, totalLength }: { totalCount: number, totalLength: number }) {
  return (
    <TableCaption className="tracking-wider">
      All Songs •
      {' '}
      {totalCount}
      {' '}
      Items •
      {' '}
      {formatMmSs(totalLength)}
    </TableCaption>
  );
}

function SongsCaptionFooterSkeleton() {
  return (
    <TableCaption className="tracking-wider">
      <Skeleton className="h-4 w-48" />
    </TableCaption>
  );
}

export default function SongsPage() {
  const { data, fetchNextPage, hasNextPage } = trpc.musicRegistry.querySongs.useInfiniteQuery({
    query: {
      orderBy: {
        createdAt: 'desc',
      },
    },
    limit: 10,
  }, {
    getNextPageParam: lastPage => lastPage.nextCursor,
  });

  const { ref, inView } = useInView();

  const replaceQueue = usePipraPlaybackState(state => state.replaceQueue);
  const appendMany = usePipraPlaybackState(state => state.appendMany);

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage]);

  const utils = trpc.useUtils();

  const allAction = useCallback(async (action: 'replace' | 'append') => {
    const ids = await utils.musicRegistry.querySongs.fetch({
      query: {
        orderBy: {
          createdAt: 'desc',
        },
      },
      limit: 1000,
    });
    if (action === 'replace') {
      replaceQueue(ids.items.map(song => song.id));
    }
    else {
      appendMany(ids.items.map(song => song.id));
    }
  }, [utils.musicRegistry.querySongs, replaceQueue, appendMany]);

  return (
    <div className="pb-8">
      <SongsHeader
        coverSongs={data?.pages[0]?.items ?? []}
        totalCount={data?.pages[0]?.totalCount ?? 0}
        totalLength={data?.pages[0]?.totalLength ?? 0}
        allAction={allAction}
      />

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
          {!hasNextPage
            ? (
                data
                  ? (
                      <SongsCaptionFooter
                        totalCount={data?.pages[0]?.totalCount ?? 0}
                        totalLength={data?.pages[0]?.totalLength ?? 0}
                      />
                    )
                  : (
                      <SongsCaptionFooterSkeleton />
                    )
              )
            : null}
        </Table>
      </div>
    </div>
  );
}
