import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';
import { SongItem } from '~pipra/components/musicItem/SongItem';
import { SongContextMenu } from '~pipra/components/SongContextMenu';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { Skeleton } from '~pipra/components/ui/skeleton';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '~pipra/components/ui/table';
import { formatMmSs } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

function SongListTableItem({ song, index }: { song: SongOutput, index: number }) {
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

export function SongTableItemSkeleton({ ref }: { ref?: React.Ref<HTMLTableRowElement> }) {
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

export function SongListTable({
  songs,
  hasNextPage,
  fetchNextPage,
}: {
  songs: SongOutput[]
  hasNextPage: boolean
  fetchNextPage: () => void
}) {
  const { ref, inView } = useInView();

  useEffect(() => {
    if (inView) {
      fetchNextPage();
    }
  }, [inView, fetchNextPage]);
  return (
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
        {songs.map((song, index) => (
          <SongListTableItem key={song.id} song={song} index={index} />
        ))}
        {hasNextPage && <SongTableItemSkeleton ref={ref} />}
      </TableBody>
    </Table>
  );
}
