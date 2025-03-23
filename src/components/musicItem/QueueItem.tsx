import type { DraggableData, DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { useCombinedRefs } from '@dnd-kit/utilities';
import { Trash2 } from 'lucide-react';
import { type ComponentPropsWithRef, useContext } from 'react';
import { SongContextMenu } from '~pipra/components/contextMenus/SongContextMenu';
import { SelectedSongContext } from '~pipra/components/contextMenus/SongContextMenu.context';
import { Button } from '~pipra/components/ui/button';
import { ContextMenu, ContextMenuTrigger } from '~pipra/components/ui/context-menu';
import { useIsDroppable } from '~pipra/hooks/useIsDroppable';
import { useUpperLowerPosition } from '~pipra/hooks/useUpperLowerPosition';
import { cn } from '~pipra/lib/utils';
import { SongItem } from '../musicItem/SongItem';

export function QueueItem({
  song,
  index,
  disableInteraction,
  isSelected,
  onClick,
  onContextMenu,
  onDoubleClick,
  onTrashCanClick,
}: {
  song: SongOutput
  index: number
  scrollToTop?: () => void
  disableInteraction?: boolean
  isSelected?: boolean
  onTrashCanClick?: () => void
} & ComponentPropsWithRef<'div'>) {
  const selectedSongs = useContext(SelectedSongContext);
  const songsToDrag = isSelected ? selectedSongs : [song];

  const { attributes, listeners, setNodeRef: setDraggableRef } = useDraggable({
    id: `queueItemDraggable-${index}-${song.id}`,
    data: {
      type: 'queueItem',
      songs: songsToDrag,
      queueIndex: index,
    } satisfies DraggableData,
  });

  const { setNodeRef: setDroppableRef, isOver, rect } = useDroppable({
    id: `queueItemDroppable-${index}-${song.id}`,
    data: {
      type: 'queueItem',
      queueIndex: index,
    } satisfies DroppableData,
    disabled: disableInteraction,
  });

  const isDroppable = useIsDroppable('queueItem');

  const upperLowerPosition = useUpperLowerPosition(isDroppable && isOver, rect?.current);

  const dropIndicatorClassName = cn(
    // Witchcraft by LLM.
    isDroppable && isOver && (
      upperLowerPosition === 'upper'
        ? 'before:absolute before:left-0 before:right-0 before:top-[0px] before:h-0.5 before:bg-primary relative'
        : upperLowerPosition === 'lower'
          ? 'after:absolute after:left-0 after:right-0 after:top-[100%] after:h-0.5 after:bg-primary relative'
          : ''
    ),
  );

  const combinedRefs = useCombinedRefs(setDraggableRef, setDroppableRef);

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          className={cn('flex flex-row items-center group transition-colors hover:bg-muted/50 px-2 py-2 rounded-sm group/container cursor-default', dropIndicatorClassName, isSelected && 'bg-muted hover:bg-muted')}
          ref={combinedRefs}
          onClick={onClick}
          onContextMenu={onContextMenu}
          onDoubleClick={onDoubleClick}
          {...attributes}
          {...listeners}
        >
          <SongItem song={song} className="flex-1" />
          <Button
            variant="ghost"
            size="icon"
            className={cn('opacity-0 group-hover:opacity-100', disableInteraction && 'group-hover:opacity-0 pointer-events-none')}
            onClick={(e) => {
              // Prevent onClick from bubbling and accidentally triggering parent onClick event
              // (typically used for selection)
              e.stopPropagation();
              onTrashCanClick?.();
            }}
          >
            <Trash2 />
          </Button>
        </div>
      </ContextMenuTrigger>
      <SongContextMenu />
    </ContextMenu>
  );
}
