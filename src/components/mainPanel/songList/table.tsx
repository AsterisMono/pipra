import type { DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import { useDroppable } from '@dnd-kit/core';
import { useContext, useState } from 'react';
import { SongContextMenu } from '~pipra/components/contextMenus/SongContextMenu';
import { CurrentPlaylistContext, SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { columns } from '~pipra/components/mainPanel/songList/columnDef';
import { SongRowRenderer } from '~pipra/components/mainPanel/songList/songRowRenderer';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { InfiniteDataTable } from '~pipra/components/ui/data-table';
import { useIsDroppable } from '~pipra/hooks/useIsDroppable';
import { cn } from '~pipra/lib/utils';
import { usePipraPlaybackState } from '~pipra/lib/zustandStores/playbackState';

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
  const replaceCurrentSong = usePipraPlaybackState(state => state.replaceCurrentSong);

  return (
    <SelectedSongContext value={songs.filter(it => rowSelection[it.id])}>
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
            onRowDoubleClick={(song) => {
              replaceCurrentSong(song.id);
            }}
            RowRenderer={SongRowRenderer}
            NoResultsPlaceHolder={SongTableNoResultsPlaceHolder}
          />
        </ContextMenuTrigger>
        <SongContextMenu />
      </ContextMenu>
    </SelectedSongContext>
  );
}

export function SongTableNoResultsPlaceHolder() {
  const playlistId = useContext(CurrentPlaylistContext);

  const { setNodeRef } = useDroppable({
    id: `playlistDroppable-${playlistId}-noResults`,
    disabled: !playlistId,
    data: {
      type: 'playlistItem',
      playlistId: playlistId!,
    } satisfies DroppableData,
  });

  const isDroppable = useIsDroppable('playlistItem');

  return (
    <div className={cn('flex justify-center items-center h-24 text-muted-foreground', isDroppable && 'animate-pulse')} ref={setNodeRef}>
      {isDroppable ? 'Drop to add song' : 'No results'}
    </div>
  );
}
