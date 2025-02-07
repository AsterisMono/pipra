import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import { createColumnHelper } from '@tanstack/react-table';
import { useState } from 'react';
import { SongContextMenu } from '~pipra/components/contextMenus/SongContextMenu';
import { SongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { SongItem } from '~pipra/components/musicItem/SongItem';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { InfiniteDataTable } from '~pipra/components/ui/data-table';
import { formatMmSs } from '~pipra/lib/utils';

const columnHelper = createColumnHelper<SongOutput>();

export const columns = [
  columnHelper.display({
    id: 'index',
    header: () => <div className="text-center">#</div>,
    cell: ({ row }) => (
      <div className="text-center font-medium text-muted-foreground">
        {row.index + 1}
      </div>
    ),
    size: 48,
  }),
  columnHelper.display({
    id: 'title',
    header: 'Title',
    cell: ({ row }) => <SongItem song={row.original} />,
  }),
  columnHelper.display({
    id: 'album',
    header: 'Album',
    cell: ({ row }) => (
      <div className="text-muted-foreground">
        {row.original.album?.title}
      </div>
    ),
  }),
  columnHelper.display({
    id: 'length',
    header: () => <div className="text-right">Length</div>,
    cell: ({ row }) => (
      <div className="text-right text-muted-foreground">
        {formatMmSs(row.original.length)}
      </div>
    ),
  }),
];

export function SongListTable({
  songs,
  hasNextPage,
  fetchNextPage,
}: {
  songs: SongOutput[]
  hasNextPage: boolean
  fetchNextPage: () => void
}) {
  const [rowSelection, setRowSelection] = useState<Record<SongId, boolean>>({});

  return (
    <SongContext value={songs.filter(it => rowSelection[it.id])}>
      <ContextMenu>
        <ContextMenuTrigger>
          <InfiniteDataTable
            columns={columns}
            data={songs}
            getRowId={row => row.id}
            rowSelection={rowSelection}
            setRowSelection={setRowSelection}
            hasNextPage={hasNextPage}
            fetchNextPage={fetchNextPage}
          />
        </ContextMenuTrigger>
        <SongContextMenu />
      </ContextMenu>
    </SongContext>
  );
}
