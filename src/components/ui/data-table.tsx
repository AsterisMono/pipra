'use client';

import type {
  ColumnDef,
  Row,
} from '@tanstack/react-table';
import {
  flexRender,
  getCoreRowModel,
  useReactTable,
} from '@tanstack/react-table';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '~pipra/components/ui/table';

interface DataTableProps<TData, TValue, TRowId extends string> {
  columns: ColumnDef<TData, TValue>[]
  data: TData[]
  getRowId: (row: TData) => TRowId
  rowSelection: Record<TRowId, boolean>
  setRowSelection: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
}

export function DataTable<TData, TValue, TRowId extends string>({
  columns,
  data,
  getRowId,
  rowSelection,
  setRowSelection,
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
      <TableBody>
        {table.getRowModel().rows?.length
          ? (
              table.getRowModel().rows.map(row => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  onClick={e => handleRowClick(e, row)}
                  onContextMenu={e => handleRowContextMenu(e, row)}
                >
                  {row.getVisibleCells().map(cell => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )
          : (
              <TableRow>
                <TableCell colSpan={columns.length} className="h-24 text-center">
                  No results
                </TableCell>
              </TableRow>
            )}
      </TableBody>
    </Table>
  );
}
