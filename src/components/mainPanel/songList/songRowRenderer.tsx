import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { useDraggable } from '@dnd-kit/core';
import { type ComponentPropsWithRef, useContext } from 'react';
import { SongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { TableRow } from '~pipra/components/ui/table';
import { cn } from '~pipra/lib/utils';

export interface SongDraggableData {
  songs: SongOutput[]
}

export function SongRowRenderer(
  props: ComponentPropsWithRef<typeof TableRow>,
) {
  const { isSelected } = props;
  const selectedSongs = useContext(SongContext);

  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: selectedSongs.map(it => it.id).join(','),
    data: {
      songs: selectedSongs,
    } satisfies SongDraggableData,
    disabled: !isSelected,
  });

  return <TableRow {...props} ref={setNodeRef} {...attributes} {...listeners} className={cn(isSelected ? 'cursor-pointer' : 'cursor-default')} />;
}
