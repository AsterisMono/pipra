import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { createColumnHelper } from '@tanstack/react-table';
import { SongItem } from '~pipra/components/musicItem/SongItem';
import { formatMmSs } from '~pipra/lib/utils';

export const columnHelper = createColumnHelper<SongOutput>();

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
