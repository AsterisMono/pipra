import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import type { SongId } from '~pipra/types/branded';
import { useState } from 'react';
import { SongContextMenu } from '~pipra/components/contextMenus/SongContextMenu';
import { SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { columns } from '~pipra/components/mainPanel/songList/columnDef';
import { SongRowRenderer } from '~pipra/components/mainPanel/songList/songRowRenderer';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { InfiniteDataTable } from '~pipra/components/ui/data-table';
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
          />
        </ContextMenuTrigger>
        <SongContextMenu />
      </ContextMenu>
    </SelectedSongContext>
  );
}
