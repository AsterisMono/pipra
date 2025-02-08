import type { DraggableData } from '~pipra/lib/dnd/draggableData.types';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { useDraggable } from '@dnd-kit/core';
import { type ComponentPropsWithRef, useContext } from 'react';
import { SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { TableRow } from '~pipra/components/ui/table';

export function SongRowRenderer(
  props: ComponentPropsWithRef<typeof TableRow<SongOutput>>,
) {
  const { isSelected, originalData } = props;
  const selectedSongs = useContext(SelectedSongContext);

  /**
   * If there are any song selected, only enable dragging if the row is selected
   * Otherwise, enable dragging for all rows, and set the data to current row
   */
  const isDraggingEnabled = selectedSongs.length > 0 ? isSelected : true;

  if (!originalData) {
    throw new Error('originalData is missing in row renderer');
  }

  const songsToDrag = selectedSongs.length > 0 ? selectedSongs : [originalData];

  const { attributes, listeners, setNodeRef } = useDraggable({
    id: songsToDrag.map(it => it.id).join(','),
    data: {
      type: 'song',
      songs: songsToDrag,
    } satisfies DraggableData,
    disabled: !isDraggingEnabled,
  });

  return <TableRow {...props} ref={setNodeRef} {...attributes} {...listeners} className="cursor-default" />;
}
