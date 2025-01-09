import type { SongOutput } from '~pipra/server/routers/musicRegistry/musicRegistry.procedures';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { Song } from '~pipra/components/Song';
import { Avatar, AvatarFallback, AvatarImage } from '~pipra/components/ui/avatar';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '~pipra/components/ui/table';
import { trpc } from '~pipra/lib/trpc';
import { formatMmSs } from '~pipra/lib/utils';

function SongTableItem({ song, index }: { song: SongOutput, index: number }) {
  return (
    <TableRow>
      <TableCell className="font-medium text-muted-foreground text-center">{index + 1}</TableCell>
      <TableCell>
        <Song song={song} />
      </TableCell>
      <TableCell className="text-muted-foreground">{song.album?.title}</TableCell>
      <TableCell className="text-right text-muted-foreground">{formatMmSs(song.length)}</TableCell>
    </TableRow>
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

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage]);

  return (
    <div className="pb-8">
      {/* Header */}
      <div className="flex flex-row gap-4 px-6 pt-6 pb-4">
        <Avatar className="h-48 w-48 rounded-md">
          <AvatarImage src="http://localhost:3000/api/song/34e49652-fac2-41c9-8bf0-2433e4e43415/coverImage" />
          <AvatarFallback>CN</AvatarFallback>
        </Avatar>
        <div className="flex flex-col justify-end gap-1">
          <div className="text-6xl font-bold">All Songs</div>
          <div className="text-sm text-muted-foreground mb-4">31 Items • 1 hr 32 min</div>
        </div>
      </div>

      {/* Table */}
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
          {!hasNextPage && <TableCaption>Pipra • Made with ♥ </TableCaption>}
        </Table>
      </div>
    </div>
  );
}
