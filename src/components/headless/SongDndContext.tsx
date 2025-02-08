import type { DraggableData, DroppableData } from '~pipra/lib/dnd/draggableData.types';
import type { SongOutput } from '~pipra/server/lib/musicRegistry/song/song.schema';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, useSensor, useSensors } from '@dnd-kit/core';
import { isNil } from 'lodash-es';
import { type ReactNode, useState } from 'react';
import { useAddSongsToPlaylist } from '~pipra/hooks/useAddSongsToPlaylist';
import { useReorderPlaylistSongs } from '~pipra/hooks/useReorderPlaylistSongs';
import { getUpperLowerPosition } from '~pipra/hooks/useUpperLowerPosition';
import { snapTopLeftToCursor } from '~pipra/lib/dnd/snapTopLeftToCursor.dndModifier';

interface SongDndContextProps {
  children: ReactNode
}

export function SongDndContext({ children }: SongDndContextProps) {
  const [draggingSongs, setDraggingSongs] = useState<SongOutput[]>([]);

  const { addSongsToPlaylist } = useAddSongsToPlaylist();
  const { reorderPlaylistSongs } = useReorderPlaylistSongs();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      onDragStart={(e) => {
        setDraggingSongs((e.active.data.current as DraggableData | undefined)?.songs ?? []);
      }}
      onDragEnd={async (e) => {
        if (e.active.data.current && e.over?.data.current) {
          const activeData = e.active.data.current as DraggableData;
          const overData = e.over.data.current as DroppableData;
          // Drag event handler
          if (overData.type === 'playlistItem' && activeData.type === 'song') {
            await addSongsToPlaylist(overData.playlistId, activeData.songs.map(it => it.id));
          }
          if (overData.type === 'playlistTableRow' && activeData.type === 'song') {
            const upperLowerPosition = getUpperLowerPosition(e.over.rect);
            const insertIndex
              = upperLowerPosition === 'upper'
                ? overData.thisRowIndex
                : upperLowerPosition === 'lower'
                  ? overData.thisRowIndex + 1
                  : null;
            if (!isNil(insertIndex)) {
              // Reorder
              reorderPlaylistSongs({
                playlistId: overData.playlistId,
                songIds: activeData.songs.map(it => it.id),
                newPosition: insertIndex,
              });
            }
          }
        }
        // console.log('drag end: active', e.active, 'over', e.over);
        setDraggingSongs([]);
      }}
      collisionDetection={pointerWithin}
    >
      {children}
      <DragOverlay modifiers={[snapTopLeftToCursor]} dropAnimation={null}>
        {draggingSongs.length > 0 && (
          <div className="flex flex-row">
            <div className="cursor-copy h-8 w-8" />
            <div className="bg-muted rounded-md opacity-90 select-none px-2 py-1 mt-4 whitespace-normal max-w-64 break-words">
              {draggingSongs.length === 1 ? draggingSongs[0].title : `${draggingSongs.length} items`}
            </div>
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
