import type { DraggableData, DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useCombinedRefs } from '@dnd-kit/utilities';
import { isNil } from 'lodash-es';
import { type ComponentPropsWithRef, useContext } from 'react';
import { PlaylistContext, SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { TableRow } from '~pipra/components/ui/table';
import { useIsDroppable } from '~pipra/hooks/useIsDroppable';
import { useMousePosition } from '~pipra/hooks/useMousePosition';
import { cn } from '~pipra/lib/utils';

export function SongRowRenderer(
  props: ComponentPropsWithRef<typeof TableRow<SongOutput>>,
) {
  const { isSelected, originalData, index } = props;
  const selectedSongs = useContext(SelectedSongContext);
  const currentPlaylistId = useContext(PlaylistContext);

  /**
   * If there are any song selected, only enable dragging if the row is selected
   * Otherwise, enable dragging for all rows, and set the data to current row
   */
  const isDraggingEnabled = selectedSongs.length > 0 ? isSelected : true;

  /**
   * Only enable dropping if we're in a playlist.
   */
  const isDroppingEnabled = !isNil(currentPlaylistId);

  if (!originalData || isNil(index)) {
    throw new Error('originalData or index is missing in song row renderer');
  }

  const songsToDrag = selectedSongs.length > 0 ? selectedSongs : [originalData];

  const { attributes, listeners, setNodeRef: setDraggableRef } = useDraggable({
    id: songsToDrag.map(it => it.id).join(','),
    data: {
      type: 'song',
      songs: songsToDrag,
    } satisfies DraggableData,
    disabled: !isDraggingEnabled,
  });

  const { setNodeRef: setDroppableRef, rect, isOver } = useDroppable({
    id: originalData.id,
    data: {
      type: 'playlistTableRow',
      accepts: ['song'],
      playlistId: currentPlaylistId!,
      index,
    } satisfies DroppableData,
    disabled: !isDroppingEnabled,
  });

  const isDroppable = useIsDroppable(['song']);

  const { y } = useMousePosition(isDroppable && isOver);

  let dropIndicatorClassName = '';
  if (!isNil(y) && !isNil(rect.current)) {
    const currentRect = rect.current;
    const middleY = currentRect.top + currentRect.height / 2;

    const shouldShowTopIndicator = y > currentRect.top && y < middleY;
    const shouldShowBottomIndicator = y > middleY && y < currentRect.top + currentRect.height;

    dropIndicatorClassName = cn(
      // Witchcraft by LLM.
      isDroppable && isOver && (
        shouldShowTopIndicator
          ? '[&>td]:before:absolute [&>td]:before:left-0 [&>td]:before:right-0 [&>td]:before:top-[0px] [&>td]:before:h-0.5 [&>td]:before:bg-primary [&>td]:relative'
          : shouldShowBottomIndicator
            ? '[&:not(:last-child)>td]:after:absolute [&:not(:last-child)>td]:after:left-0 [&:not(:last-child)>td]:after:right-0 [&:not(:last-child)>td]:after:top-[100%] [&:not(:last-child)>td]:after:h-0.5 [&:not(:last-child)>td]:after:bg-primary [&:not(:last-child)>td]:relative'
            : ''
      ),
    );
  }

  const combinedRefs = useCombinedRefs(setDraggableRef, setDroppableRef);

  return (
    <TableRow
      {...props}
      ref={combinedRefs}
      {...attributes}
      {...listeners}
      className={cn(
        'cursor-default',
        dropIndicatorClassName,
      )}
    />
  );
}
