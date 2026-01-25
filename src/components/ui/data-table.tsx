import type {
  ColumnDef,
  Row,
} from '@tanstack/react-table';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { Loader } from 'lucide-react';
import { useRef } from 'react';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~pipra/components/ui/table';
import { useClickOutside } from '~pipra/hooks/useClickOutside';
import { useInfiniteScroll } from '~pipra/hooks/useInfiniteScroll';

interface DataTableProps<TData, TValue, TRowId extends string> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  getRowId: (row: TData) => TRowId
  rowSelection: Record<TRowId, boolean>
  setRowSelection: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
  hasNextPage?: boolean
  fetchNextPage?: () => void
  onRowDoubleClick?: (row: TData) => void
  RowRenderer?: React.ComponentType<React.ComponentPropsWithRef<typeof TableRow<TData>>>
  NoResultsPlaceHolder?: React.ComponentType
}

export function InfiniteDataTable<TData, TValue, TRowId extends string>({
  columns,
  data,
  getRowId,
  rowSelection,
  setRowSelection,
  fetchNextPage,
  hasNextPage,
  onRowDoubleClick,
  RowRenderer = TableRow,
  NoResultsPlaceHolder,
}: DataTableProps<TData, TValue, TRowId>) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getRowId,
    onRowSelectionChange: (updater) => {
      setRowSelection(typeof updater === 'function' ? updater(rowSelection) : updater);
    },
    state: {
      rowSelection,
    },
    enableMultiRowSelection: true,
  });

  const handleRowClick = (event: React.MouseEvent, row: Row<TData>) => {
    const isMultiSelectKeyPressed = event.ctrlKey || event.metaKey;

    if (!isMultiSelectKeyPressed) {
      setRowSelection(old => ({
        [row.id]: !old[row.id],
      }));
    }
    else {
      row.getToggleSelectedHandler()(event);
    }
  };

  const handleRowContextMenu = (event: React.MouseEvent, row: Row<TData>) => {
    if (!row.getIsSelected()) {
      setRowSelection({ [row.id]: true });
    }
  };

  const handleRowDoubleClick = (row: Row<TData>) => {
    onRowDoubleClick?.(row.original);
  };

  const tableBodyRef = useRef<HTMLTableSectionElement>(null);

  useClickOutside([tableBodyRef], () => {
    // To prevent clearing the selection immediately when clicking on context menu items.
    setTimeout(() => setRowSelection({}));
  });

  const loaderRef = useInfiniteScroll(fetchNextPage);

  return (
    <Table>
      <TableHeader>
        {table.getHeaderGroups().map(headerGroup => (
          <TableRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              return (
                <TableHead key={header.id}>
                  {header.isPlaceholder
                    ? null
                    : flexRender(
                        header.column.columnDef.header,
                        header.getContext(),
                      )}
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody ref={tableBodyRef}>
        {table.getRowModel().rows?.length
          ? (
              table.getRowModel().rows.map(row => (
                <RowRenderer
                  key={row.id}
                  index={row.index}
                  isSelected={row.getIsSelected()}
                  data-state={row.getIsSelected() && 'selected'}
                  onClick={e => handleRowClick(e, row)}
                  onContextMenu={e => handleRowContextMenu(e, row)}
                  onDoubleClick={() => handleRowDoubleClick(row)}
                  originalData={row.original}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </RowRenderer>
              ))
            )
          : (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  {NoResultsPlaceHolder
                    ? (
                        <NoResultsPlaceHolder />
                      )
                    : (
                        <div className="flex justify-center items-center h-24 text-muted-foreground">
                          No results
                        </div>
                      )}
                </TableCell>
              </TableRow>
            )}
        {hasNextPage && (
          <TableRow ref={loaderRef}>
            <TableCell colSpan={columns.length}>
              <div className="flex justify-center items-center">
                <Loader className="animate-pulse text-muted-foreground" />
              </div>
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
